// =====================================================================
// Tela: Meu Common App
// Você cola a página "My Colleges" do Common App, o site reconhece as
// faculdades e confere com o seu plano. A lógica fica em js/commonapp.js.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;
  const CA = function () { return AG.commonApp; };

  const ROTULO_NIVEL = { alerta: "Mude", atencao: "Confira", info: "Aviso", ok: "Tudo certo" };

  function quando(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  function seletorPlano(valor, rotulo, aoMudar) {
    const sel = el("select", { class: "campo-select", "aria-label": rotulo, onchange: function () { aoMudar(sel.value); } },
      AG.PLANOS.map(function (p) { return el("option", { value: p, selected: p === valor ? true : null }, p); }));
    return sel;
  }

  function blocoColar(aoLer) {
    const area = el("textarea", {
      class: "nota-area ca-colar",
      rows: 6,
      "aria-label": "Texto copiado da página My Colleges do Common App",
      placeholder: "Cole aqui o texto da página My Colleges (Ctrl+V)",
    });
    const estado = el("p", { class: "nota-estado", "aria-live": "polite" });
    const botao = el("button", { type: "button", class: "botao" }, "Ler minha lista");
    botao.addEventListener("click", function () {
      if (!area.value.trim()) {
        estado.textContent = "Cole o texto antes de clicar.";
        area.focus();
        return;
      }
      const r = CA().importarTexto(area.value);
      area.value = "";
      AG.aviso(r.itens.length ? "Encontrei " + r.itens.length + " faculdades na sua lista." : "Não reconheci nenhuma faculdade. Confira se copiou a página certa.");
      aoLer();
    });
    return el("div", { class: "ca-passos" },
      el("ol", { class: "passos" },
        el("li", null, "Entre em ", el("a", { href: "https://apply.commonapp.org", target: "_blank", rel: "noopener" }, "apply.commonapp.org"),
          " e abra ", el("strong", null, "My Colleges"), " (ou o ", el("strong", null, "Dashboard"), ")."),
        el("li", null, "Selecione a página toda e copie: ", el("kbd", null, "Ctrl+A"), " e depois ", el("kbd", null, "Ctrl+C"),
          ". No celular: segure o dedo no texto, ", el("em", null, "Selecionar tudo"), " e ", el("em", null, "Copiar"), "."),
        el("li", null, "Cole aqui embaixo e clique em ", el("strong", null, "Ler minha lista"), ".")
      ),
      area,
      el("div", { class: "filtros" }, botao),
      estado,
      el("p", { class: "nota-rodape" },
        "O site não entra na sua conta e nunca pede sua senha: ele só lê o texto que você colar. ",
        "Se ele errar o plano de alguma faculdade, corrija na lista abaixo ou cole o texto no chat e peça ao Claude.")
    );
  }

  function listaAvisos(avisos) {
    return el("ul", { class: "ca-avisos" }, avisos.map(function (a) {
      return el("li", { class: "ca-aviso ca-" + a.nivel },
        el("span", { class: "ca-aviso-nivel" }, ROTULO_NIVEL[a.nivel] || a.nivel),
        el("span", { class: "ca-aviso-texto" }, a.texto,
          a.uniId ? [" ", el("a", { href: "#/universidade/" + a.uniId }, "Abrir")] : null)
      );
    }));
  }

  function itemDaLista(it, aoMudar) {
    const u = AG.modelo.porId[it.id];
    if (!u) return null;
    const previsto = CA().planoPrevisto(u);
    const diferente = previsto && it.plano !== "Não sei" && previsto !== it.plano;
    const prox = AG.proximoPrazo(u);
    return el("li", { class: "ca-item" + (diferente ? " ca-item-diferente" : "") },
      el("div", { class: "ca-item-topo" },
        el("a", { class: "ca-item-nome", href: "#/universidade/" + u.id }, u.nome),
        u.grupo === "reserva" ? el("span", { class: "tag-reserva" }, "reserva no seu plano") : null,
        AG.chipStatus(AG.statusDe(u))
      ),
      el("div", { class: "ca-item-campos" },
        el("label", { class: "ca-campo" },
          el("span", { class: "rotulo-campo" }, "Plano no Common App"),
          seletorPlano(it.plano, "Plano no Common App para " + u.nome, function (v) {
            CA().definirItem(u.id, v);
            AG.aviso(u.curto + ": " + v);
            aoMudar();
          })),
        el("div", { class: "ca-campo" },
          el("span", { class: "rotulo-campo" }, "Seu plano"),
          el("span", { class: diferente ? "ca-previsto diferente" : "ca-previsto" }, previsto || "não definido")),
        el("div", { class: "ca-campo" },
          el("span", { class: "rotulo-campo" }, "Próximo prazo"),
          prox ? el("span", null, el("span", { class: "td-data" }, AG.data.curta(prox.data)), " ", AG.chipPrazo(prox.data)) : el("span", { class: "fraco" }, u.prazoTexto || "—"))
      ),
      el("button", { type: "button", class: "botao-icone ca-remover", "aria-label": "Tirar " + u.nome + " da lista",
        onclick: function () {
          CA().removerItem(u.id);
          AG.aviso(u.curto + " saiu da lista salva (no Common App você tira em My Colleges).");
          aoMudar();
        } }, "Tirar da lista")
    );
  }

  function adicionarManual(dados, aoMudar) {
    const ja = {};
    (dados ? dados.itens : []).forEach(function (it) { ja[it.id] = true; });
    const opcoes = AG.modelo.universidades.filter(function (u) { return !ja[u.id]; });
    if (!opcoes.length) return null;
    const uniSel = el("select", { class: "campo-select", "aria-label": "Faculdade" },
      opcoes.map(function (u) { return el("option", { value: u.id }, u.nome + (u.grupo === "reserva" ? " (reserva)" : "")); }));
    let plano = "Regular Decision";
    const planoSel = seletorPlano(plano, "Plano", function (v) { plano = v; });
    return el("div", { class: "filtros ca-adicionar" },
      uniSel, planoSel,
      el("button", { type: "button", class: "botao botao-secundario", onclick: function () {
        CA().definirItem(uniSel.value, plano);
        aoMudar();
      } }, "Adicionar à lista"));
  }

  AG.telas.commonapp = function (alvo) {
    alvo.appendChild(AG.cabecalhoPagina("Meu Common App",
      "As faculdades que você escolheu no Common App, conferidas com o seu plano. O site avisa o que precisa mudar."));

    const corpo = el("div");
    alvo.appendChild(corpo);

    function desenhar() {
      AG.limpar(corpo);
      if (AG.atualizarMenu) AG.atualizarMenu();
      const dados = CA().ler();
      const avisos = CA().conferir();

      corpo.appendChild(AG.secao(dados ? "Atualizar a lista" : "Trazer a lista do Common App",
        dados ? AG.detalhes("Colar a página My Colleges de novo", blocoColar(desenhar), false, "última vez: " + quando(dados.atualizadoEm))
          : blocoColar(desenhar),
        { descricao: dados ? null : "O Common App não deixa outros sites lerem a sua conta, então o jeito é copiar e colar. Leva 10 segundos." }));

      if (!dados) return;

      const pedir = AG.chat ? el("button", { type: "button", class: "botao botao-secundario", onclick: function () {
        AG.chat.abrir("Revise a minha lista do Common App. Compare com o meu plano, os prazos e as chances, e me diga o que eu devo mudar lá (e por quê).", true);
      } }, "Pedir ao Claude para revisar") : null;

      corpo.appendChild(AG.secao("O que conferir", el("div", null, listaAvisos(avisos), pedir ? el("div", { class: "filtros" }, pedir) : null)));

      const itens = dados.itens.slice().sort(function (a, b) {
        const ua = AG.modelo.porId[a.id], ub = AG.modelo.porId[b.id];
        return (ua ? ua.prioridade : 999) - (ub ? ub.prioridade : 999);
      });
      corpo.appendChild(AG.secao("Sua lista no Common App",
        el("div", null,
          AG.barraProgresso(Math.min(itens.length, CA().LIMITE), CA().LIMITE, "Vagas usadas no Common App"),
          el("p", { class: "contador" }, itens.length + " de " + CA().LIMITE + " vagas usadas"),
          itens.length ? el("ul", { class: "ca-lista" }, itens.map(function (it) { return itemDaLista(it, desenhar); }))
            : el("p", { class: "vazio" }, "Nenhuma faculdade na lista."),
          adicionarManual(dados, desenhar)
        ),
        { descricao: "Mudanças aqui só atualizam o site. No Common App, a mudança é com você: o Claude e o site não mexem na sua conta." }));

      corpo.appendChild(el("p", { class: "nota-rodape" },
        "Lista salva em " + quando(dados.atualizadoEm) + ". ",
        el("button", { type: "button", class: "botao-icone", onclick: function () {
          if (confirm("Apagar a lista do Common App salva neste navegador?")) {
            CA().apagar();
            desenhar();
          }
        } }, "Apagar lista salva")));
    }
    desenhar();
  };
})();
