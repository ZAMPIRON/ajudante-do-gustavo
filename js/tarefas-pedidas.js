// =====================================================================
// tarefas-pedidas.js — tarefas que alguém (a Ana Paula) pede ao Gustavo
// ---------------------------------------------------------------------
// Cada tarefa fica no grupo "tarefasPedidas", uma chave por tarefa
// (assim duas pessoas mexendo ao mesmo tempo não apagam a do outro):
//   { texto, uniId, prazo (AAAA-MM-DD), por, porNome, criadaEm, feita, feitaEm }
// Não passam pela aprovação: o Gustavo recebe um aviso quando chega uma
// tarefa nova, e quem pediu recebe um aviso quando ele termina.
//
// Respostas: grupo "respostasTarefa", uma chave por resposta
// ("<id da tarefa>~<id da resposta>"), para ninguém apagar a do outro:
//   { tarefa, texto, por, porNome, em }
// Quem não escreveu a resposta recebe um aviso quando ela chega.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;
  const GRUPO = "tarefasPedidas";
  const GRUPO_RESPOSTAS = "respostasTarefa";

  function eu() {
    return AG.nuvem && AG.nuvem.usuario ? AG.nuvem.usuario() : null;
  }

  function todas() {
    const g = AG.salvo.grupo(GRUPO);
    return Object.keys(g).map(function (id) { return Object.assign({ id: id }, g[id]); })
      .sort(function (a, b) {
        if (!!a.feita !== !!b.feita) return a.feita ? 1 : -1;
        if (a.feita) return String(b.feitaEm || "").localeCompare(String(a.feitaEm || ""));
        if ((a.prazo || "9") !== (b.prazo || "9")) return (a.prazo || "9") < (b.prazo || "9") ? -1 : 1;
        return String(b.criadaEm || "").localeCompare(String(a.criadaEm || ""));
      });
  }

  AG.tarefasPedidas = {
    GRUPO: GRUPO,
    todas: todas,
    pendentes: function () { return todas().filter(function (t) { return !t.feita; }); },
    daUni: function (uniId) { return todas().filter(function (t) { return t.uniId === uniId; }); },
    ler: function (id) { const t = AG.salvo.ler(GRUPO, id, null); return t ? Object.assign({ id: id }, t) : null; },
    adicionar: function (dados) {
      const quem = eu();
      const id = "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      AG.salvo.escrever(GRUPO, id, {
        texto: String(dados.texto).trim(),
        uniId: dados.uniId || "",
        prazo: dados.prazo || "",
        por: quem ? quem.id : "",
        porNome: quem ? quem.nome : "",
        criadaEm: new Date().toISOString(),
        feita: false,
      });
      return id;
    },
    mudarPrazo: function (id, prazo) {
      const t = AG.salvo.ler(GRUPO, id, null);
      if (t) AG.salvo.escrever(GRUPO, id, Object.assign({}, t, { prazo: prazo }));
    },
    marcar: function (id, feita) {
      const t = AG.salvo.ler(GRUPO, id, null);
      if (!t) return;
      const quem = eu();
      AG.salvo.escrever(GRUPO, id, Object.assign({}, t, feita
        ? { feita: true, feitaEm: new Date().toISOString(), feitaPor: quem ? quem.nome : "" }
        : { feita: false, feitaEm: "", feitaPor: "" }));
    },
    apagar: function (id) {
      AG.tarefasPedidas.respostas(id).forEach(function (r) { AG.salvo.escrever(GRUPO_RESPOSTAS, r.chave, null); });
      AG.salvo.escrever(GRUPO, id, null);
    },
    GRUPO_RESPOSTAS: GRUPO_RESPOSTAS,
    // Respostas de uma tarefa, da mais antiga para a mais nova
    respostas: function (id) {
      const g = AG.salvo.grupo(GRUPO_RESPOSTAS);
      return Object.keys(g)
        .filter(function (k) { return g[k] && g[k].tarefa === id; })
        .map(function (k) { return Object.assign({ chave: k }, g[k]); })
        .sort(function (a, b) { return String(a.em || "").localeCompare(String(b.em || "")); });
    },
    responder: function (id, texto) {
      const t = AG.salvo.ler(GRUPO, id, null);
      const limpo = String(texto || "").trim();
      if (!t || !limpo) return false;
      const quem = eu();
      const chave = id + "~r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      AG.salvo.escrever(GRUPO_RESPOSTAS, chave, {
        tarefa: id,
        texto: limpo,
        por: quem ? quem.id : "",
        porNome: quem ? quem.nome : "",
        em: new Date().toISOString(),
      });
      return true;
    },
    // Para quem vai a resposta (o "outro" da conversa)
    destinatario: function (t) {
      const quem = eu();
      if (!quem) return "";
      if (quem.aprova) return t.porNome && t.por !== quem.id ? t.porNome : "";
      return "Gustavo";
    },
    // Quem pode apagar: quem pediu (ou qualquer um, sem login)
    podeApagar: function (t) {
      const quem = eu();
      return !quem || !t.por || t.por === quem.id || quem.aprova;
    },
  };

  function dataCurta(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  }

  function dataEHora(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : dataCurta(iso) + ", " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  // Conversa de uma tarefa: as respostas + o botão "Responder" (abre a caixa)
  function blocoRespostas(t) {
    const respostas = AG.tarefasPedidas.respostas(t.id);
    const para = AG.tarefasPedidas.destinatario(t);
    const caixa = el("div", { class: "tarefa-responder" });

    function abrirForm() {
      AG.limpar(caixa);
      const campoId = "resposta-" + t.id;
      const texto = el("textarea", { class: "campo-texto", id: campoId, rows: 2,
        placeholder: para ? "Escreva a resposta para " + para : "Escreva a resposta" });
      const form = el("form", { class: "tarefa-responder-form" },
        el("label", { for: campoId, class: "rotulo-campo" }, para ? "Resposta para " + para : "Resposta"),
        texto,
        el("div", { class: "tarefa-responder-botoes" },
          el("button", { type: "submit", class: "botao" }, para ? "Enviar para " + para : "Enviar resposta"),
          el("button", { type: "button", class: "botao botao-secundario", onclick: fechar }, "Cancelar")));
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!texto.value.trim()) { texto.focus(); return; }
        AG.tarefasPedidas.responder(t.id, texto.value);
        AG.aviso(para ? "Resposta enviada para " + para + "." : "Resposta salva.");
        AG.redesenhar();
      });
      caixa.appendChild(form);
      texto.focus();
    }
    function fechar() {
      AG.limpar(caixa);
      caixa.appendChild(el("button", { type: "button", class: "botao-icone tarefa-responder-abrir",
        "aria-label": "Responder a tarefa: " + t.texto, onclick: abrirForm },
        respostas.length ? "Responder de novo" : "Responder"));
    }
    fechar();

    return el("div", { class: "tarefa-respostas" },
      respostas.length ? el("ul", { class: "tarefa-respostas-lista", "aria-label": "Respostas" }, respostas.map(function (r) {
        return el("li", { class: "tarefa-resposta" },
          el("p", { class: "tarefa-resposta-quem" }, el("strong", null, r.porNome || "Resposta"), " · " + dataEHora(r.em)),
          el("p", { class: "tarefa-resposta-texto" }, r.texto));
      })) : null,
      caixa);
  }

  // Lista com caixinhas. opcoes: { semUni: true } esconde o nome da faculdade
  AG.listaTarefasPedidas = function (itens, opcoes) {
    opcoes = opcoes || {};
    if (!itens.length) return el("p", { class: "vazio" }, opcoes.vazio || "Nenhuma tarefa.");
    return el("ul", { class: "tarefas tarefas-pedidas" }, itens.map(function (t) {
      const u = t.uniId ? AG.modelo.porId[t.uniId] : null;
      const caixa = el("input", { type: "checkbox", checked: t.feita ? true : null, "aria-label": "Feita: " + t.texto,
        onchange: function () { AG.tarefasPedidas.marcar(t.id, caixa.checked); AG.aviso(caixa.checked ? "Tarefa feita." : "Tarefa reaberta."); AG.redesenhar(); } });
      const meta = [];
      if (t.porNome) meta.push(t.porNome + " pediu em " + dataCurta(t.criadaEm));
      else if (t.criadaEm) meta.push("Pedida em " + dataCurta(t.criadaEm));
      const partes = [meta.join("")];
      return el("li", { class: "tarefa tarefa-pedida" + (t.feita ? " feita" : "") },
        el("div", { class: "tarefa-pedida-corpo" },
          el("label", null, caixa, el("span", null, t.texto)),
          el("p", { class: "tarefa-pedida-meta" },
            partes,
            u && !opcoes.semUni ? [" · ", el("a", { href: "#/universidade/" + u.id }, u.curto)] : null,
            t.prazo && !t.feita ? [" · até " + AG.data.curta(t.prazo) + " ", AG.chipPrazo(t.prazo)] : null,
            !t.feita ? [" · ", AG.mudarData(t.prazo, t.texto, function (nova) { AG.tarefasPedidas.mudarPrazo(t.id, nova); })] : null,
            t.feita && t.feitaEm ? " · feita em " + dataCurta(t.feitaEm) + (t.feitaPor ? " por " + t.feitaPor : "") : null),
          blocoRespostas(t)),
        AG.tarefasPedidas.podeApagar(t) ? el("button", { type: "button", class: "botao-icone", "aria-label": "Apagar tarefa: " + t.texto,
          onclick: function () {
            if (!confirm("Apagar a tarefa “" + t.texto + "”?")) return;
            AG.tarefasPedidas.apagar(t.id);
            AG.redesenhar();
          } }, "Apagar") : null);
    }));
  };

  // Formulário "pedir uma tarefa". uniId: já vem escolhida (página da faculdade)
  AG.formTarefaPedida = function (uniId) {
    const quem = eu();
    const texto = el("textarea", { class: "campo-texto", id: "tarefa-pedida-texto", rows: 3,
      placeholder: "Ex.: dar uma olhada no site da bolsa da Grinnell e me contar o que pedem" });
    const uni = el("select", { class: "campo-select", id: "tarefa-pedida-uni" },
      el("option", { value: "" }, "Nenhuma (vale para tudo)"),
      AG.modelo.universidades.map(function (u) {
        return el("option", { value: u.id, selected: u.id === uniId ? true : null }, u.nome);
      }));
    const prazo = el("input", { type: "date", class: "campo-texto campo-data", id: "tarefa-pedida-prazo" });
    const form = el("form", { class: "tarefa-pedida-form" },
      el("label", { for: "tarefa-pedida-texto", class: "rotulo-campo" }, quem && !quem.aprova ? "O que o Gustavo precisa fazer?" : "Tarefa"),
      texto,
      el("div", { class: "tarefa-pedida-linha" },
        el("div", { class: "ca-campo" }, el("label", { for: "tarefa-pedida-uni", class: "rotulo-campo" }, "Sobre qual faculdade?"), uni),
        el("div", { class: "ca-campo" }, el("label", { for: "tarefa-pedida-prazo", class: "rotulo-campo" }, "Até quando? (opcional)"), prazo)),
      el("button", { type: "submit", class: "botao" }, quem && !quem.aprova ? "Pedir ao Gustavo" : "Adicionar tarefa"));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!texto.value.trim()) { texto.focus(); return; }
      AG.tarefasPedidas.adicionar({ texto: texto.value, uniId: uni.value, prazo: prazo.value });
      AG.aviso(quem && !quem.aprova ? "Pedido enviado ao Gustavo." : "Tarefa adicionada.");
      AG.redesenhar();
    });
    return form;
  };
})();
