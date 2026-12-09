// =====================================================================
// Tela: Painel (página inicial)
// O "painel de embarque" mostra os próximos prazos como voos.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  // Junta os prazos da mesma faculdade no mesmo dia numa linha só
  function agrupar(eventos) {
    const grupos = [];
    eventos.forEach(function (ev) {
      const chave = (ev.uni ? ev.uni.id : ev.id) + "|" + ev.data;
      let g = grupos.filter(function (x) { return x.chave === chave; })[0];
      if (!g) {
        g = { chave: chave, principal: ev, outros: [] };
        grupos.push(g);
      } else if (ev.tipo === "aplicacao" && g.principal.tipo !== "aplicacao") {
        g.outros.push(g.principal);
        g.principal = ev;
      } else {
        g.outros.push(ev);
      }
    });
    return grupos;
  }

  // Reservas só entram no painel se você já está aplicando para elas
  function entraNoPainel(ev) {
    if (!ev.uni) return true;
    const classe = AG.classeStatus(AG.statusDe(ev.uni));
    if (classe === "st-desisti") return false;
    if (ev.uni.grupo === "common") return true;
    return classe === "st-andamento" || classe === "st-pronta" || classe === "st-enviada" || classe === "st-completa";
  }

  function linhaDoPainel(grupo, indice) {
    const ev = grupo.principal;
    const u = ev.uni;
    const dias = AG.data.diasAte(ev.data);
    const urg = AG.data.urgencia(ev.data);
    const destino = u ? u.curto : "Tarefa";
    const rota = u && u.aeroporto ? "GRU–" + u.aeroporto : "—";
    const status = u ? AG.statusDe(u) : null;
    const extras = grupo.outros.map(function (o) { return AG.TIPOS_PRAZO[o.tipo] || o.tipo; });
    const conteudo = [
      el("span", { class: "painel-celula c-data" }, el("span", { class: "flap ambar" }, AG.data.curta(ev.data).toUpperCase())),
      el("span", { class: "painel-celula c-destino" }, el("span", { class: "flap" }, destino.toUpperCase())),
      el("span", { class: "painel-celula c-rota" }, el("span", { class: "flap apagado" }, rota)),
      el("span", { class: "painel-celula c-oque" }, ev.texto + (ev.aprox ? " (aprox.)" : ""),
        extras.length ? el("span", { class: "painel-extra" }, " + " + extras.join(" + ").toLowerCase() + " no mesmo dia") : null),
      el("span", { class: "painel-celula c-faltam" },
        el("span", { class: "flap " + (urg === "urgente" ? "vermelho" : "ambar") }, dias === 0 ? "HOJE" : dias + (dias === 1 ? " DIA" : " DIAS"))),
      el("span", { class: "painel-celula c-status" }, status ? AG.chipStatus(status) : el("span", { class: "chip st-tarefa" }, AG.TIPOS_PRAZO[ev.tipo] || "Tarefa")),
    ];
    const atributos = {
      class: "painel-linha",
      style: { "--atraso": indice * 70 + "ms" },
      "aria-label": AG.data.longa(ev.data) + ", " + destino + ": " + ev.texto + ", " + AG.data.faltam(ev.data),
    };
    if (u) {
      atributos.href = "#/universidade/" + u.id;
      return el("a", atributos, conteudo);
    }
    atributos.href = "#/prazos";
    return el("a", atributos, conteudo);
  }

  function painelDeEmbarque() {
    const proximos = agrupar(AG.modelo.eventos.filter(function (ev) {
      return AG.data.diasAte(ev.data) >= 0 && ev.tipo !== "resultado" && !AG.eventoFeito(ev) && entraNoPainel(ev);
    })).slice(0, 8);

    const cab = el("div", { class: "painel-cab", "aria-hidden": "true" },
      ["Data", "Faculdade", "Rota", "O que fazer", "Faltam", "Status"].map(function (t, i) {
        return el("span", { class: "painel-celula c-" + ["data", "destino", "rota", "oque", "faltam", "status"][i] }, t);
      })
    );

    const lista = el("div", { class: "painel-lista" },
      proximos.length ? proximos.map(linhaDoPainel) :
        el("p", { class: "painel-vazio" }, "Nenhum prazo pela frente. Confira a aba Prazos para ver os que já passaram.")
    );

    return el("section", { class: "painel-embarque", "aria-labelledby": "titulo-painel" },
      el("div", { class: "painel-topo" },
        el("h2", { id: "titulo-painel", class: "painel-titulo" }, "Próximos prazos"),
        el("p", { class: "painel-hoje" }, "Hoje: " + AG.data.hojeLonga())
      ),
      cab,
      lista,
      el("p", { class: "painel-rodape" },
        "Para mudar uma data ou marcar como feito, vá na aba ",
        el("a", { href: "#/prazos" }, "Prazos"),
        ".")
    );
  }

  // Barra segmentada: como estão as 20 do Common App
  function resumoDas20() {
    const das20 = AG.modelo.universidades.filter(function (u) { return u.grupo === "common"; });
    const contagem = { completa: 0, enviada: 0, pronta: 0, andamento: 0, resto: 0 };
    const restoDetalhe = {};
    das20.forEach(function (u) {
      const s = AG.statusDe(u);
      const c = AG.classeStatus(s);
      if (c === "st-completa") contagem.completa++;
      else if (c === "st-enviada") contagem.enviada++;
      else if (c === "st-pronta") contagem.pronta++;
      else if (c === "st-andamento") contagem.andamento++;
      else {
        contagem.resto++;
        restoDetalhe[s] = (restoDetalhe[s] || 0) + 1;
      }
    });
    const total = das20.length || 1;
    const partes = [
      { chave: "completa", nome: "Completa", n: contagem.completa },
      { chave: "enviada", nome: "Enviada, falta algo", n: contagem.enviada },
      { chave: "pronta", nome: "Pronta no Common App, falta enviar", n: contagem.pronta },
      { chave: "andamento", nome: "Em andamento", n: contagem.andamento },
    ];
    const barra = el("div", {
      class: "segmentos",
      role: "img",
      "aria-label": partes.map(function (p) { return p.nome + ": " + p.n; }).join("; ") + "; ainda não começadas ou decidindo: " + contagem.resto,
    }, partes.filter(function (p) { return p.n > 0; }).map(function (p) {
      return el("span", { class: "segmento seg-" + p.chave, style: { width: (p.n / total) * 100 + "%" }, title: p.nome + ": " + p.n });
    }));

    const tiposResto = Object.keys(restoDetalhe);
    const restoTexto = tiposResto.length > 1 || (tiposResto[0] && tiposResto[0] !== "Não comecei")
      ? tiposResto.map(function (s) { return s.toLowerCase() + " " + restoDetalhe[s]; }).join(", ")
      : "";
    const legenda = el("ul", { class: "legenda" },
      partes.map(function (p) {
        return el("li", null, el("span", { class: "legenda-cor seg-" + p.chave }), p.nome, el("strong", null, " " + p.n));
      }),
      el("li", null, el("span", { class: "legenda-cor seg-resto" }), "Falta começar", el("strong", null, " " + contagem.resto),
        restoTexto ? el("span", { class: "legenda-obs" }, " (" + restoTexto + ")") : null)
    );

    return el("div", { class: "quadro quadro-progresso" },
      el("h2", { class: "quadro-titulo" }, "Suas 20 no Common App"),
      barra,
      legenda,
      el("a", { class: "botao-texto", href: "#/inscricoes" }, "Atualizar status das inscrições")
    );
  }

  // Seu Duolingo comparado com cada faculdade
  function resumoIngles() {
    const nota = AG.seuDuolingo();
    const pedemMais = AG.modelo.universidades
      .filter(function (u) { return AG.situacaoIngles(u).codigo === "abaixo"; })
      .sort(function (a, b) { return b.ingles.det - a.ingles.det; });
    const opcionais = AG.modelo.universidades.filter(function (u) { return AG.situacaoIngles(u).codigo === "opcional"; });

    return el("div", { class: "quadro quadro-ingles" },
      el("h2", { class: "quadro-titulo" }, "Seu Duolingo: " + nota),
      el("p", { class: "quadro-texto" },
        pedemMais.length === 0 ? "Sua nota alcança o que todas as faculdades da lista pedem ou esperam." :
          pedemMais.length + (pedemMais.length === 1 ? " faculdade da lista pede" : " faculdades da lista pedem") +
          " ou esperam mais que " + nota + ". Refazer a prova antes dos prazos de janeiro é a ação que mais muda o jogo."),
      el("ul", { class: "lista-curta" }, pedemMais.map(function (u) {
        return el("li", null,
          el("a", { href: "#/universidade/" + u.id }, u.curto),
          u.grupo === "reserva" ? el("span", { class: "tag-reserva" }, "reserva") : null,
          el("span", { class: "lista-valor" }, el("strong", null, String(u.ingles.det)), " " + u.ingles.comoLer));
      })),
      opcionais.length ? el("p", { class: "quadro-obs" },
        "Inglês opcional ou só incentivado: " + opcionais.map(function (u) { return u.curto; }).join(", ") + ". Nessas, pense se vale mandar o " + nota + ".") : null,
      el("a", { class: "botao-texto", href: "#/perfil" }, "Atualizar sua nota depois de refazer")
    );
  }

  function alertaCSS() {
    return el("div", { class: "quadro quadro-alerta", role: "note" },
      el("h2", { class: "quadro-titulo" }, "CSS Profile fora do ar"),
      el("p", { class: "quadro-texto" },
        "O College Board tirou o CSS Profile do ar em 27/nov depois de um ataque. Segundo a Reed (e-mail de 8/dez), o College Board espera que ele volte até o fim de dezembro."),
      el("p", { class: "quadro-texto" },
        "O que as faculdades responderam: Reed e Brandeis aceitam o ISFAA no lugar do CSS. A Union não aceita CSS de internacional (só a Certification of Finances dela). A Williams não quer nada de bolsa agora. A Trinity só aceita o CSS e a Rochester pediu o CSS (não falou de ISFAA); nas duas o atraso não é penalizado: mande assim que voltar. Ainda sem resposta: Grinnell (ED II), Case Western e Richmond."),
      el("p", { class: "quadro-links" },
        el("a", { href: "https://cssprofile.collegeboard.org", target: "_blank", rel: "noopener" }, "Ver se o CSS voltou"),
        el("a", { href: "https://money.com/college-board-hack-css-profile/", target: "_blank", rel: "noopener" }, "Notícia sobre o ataque (Money)"))
    );
  }

  // Lista de tarefas sua (fica salva no navegador)
  function tarefas() {
    const lista = el("ul", { class: "tarefas" });
    const form = el("form", { class: "tarefa-form" });
    const campo = el("input", { type: "text", class: "campo-texto", placeholder: "Ex.: pedir à professora de Física para enviar a carta", "aria-label": "Nova tarefa" });
    form.appendChild(campo);
    form.appendChild(el("button", { type: "submit", class: "botao" }, "Adicionar"));

    function ler() { return AG.salvo.ler("tarefas", "lista", []); }
    function gravar(itens) { AG.salvo.escrever("tarefas", "lista", itens.length ? itens : null); }

    function desenhar() {
      AG.limpar(lista);
      const itens = ler();
      if (!itens.length) {
        lista.appendChild(el("li", { class: "vazio" }, "Sua lista está vazia. Escreva a próxima coisa que você precisa fazer."));
        return;
      }
      itens.forEach(function (t, i) {
        const caixa = el("input", { type: "checkbox", checked: t.feito ? true : null, "aria-label": "Concluir: " + t.texto,
          onchange: function () { const it = ler(); it[i].feito = caixa.checked; gravar(it); desenhar(); } });
        lista.appendChild(el("li", { class: "tarefa" + (t.feito ? " feita" : "") },
          el("label", null, caixa, el("span", null, t.texto)),
          el("button", { type: "button", class: "botao-icone", "aria-label": "Apagar tarefa: " + t.texto,
            onclick: function () { const it = ler(); it.splice(i, 1); gravar(it); desenhar(); } }, "Apagar")
        ));
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const texto = campo.value.trim();
      if (!texto) return;
      const it = ler();
      it.push({ texto: texto, feito: false });
      gravar(it);
      campo.value = "";
      desenhar();
    });
    desenhar();
    return el("div", { class: "quadro quadro-tarefas" },
      el("h2", { class: "quadro-titulo" }, "Sua lista de tarefas"),
      form,
      lista
    );
  }

  function estrategia() {
    const notas = AG.notasDaAba("0. As 20 do Common App", 40).filter(function (n) { return /^Estratégia/i.test(n); });
    const texto = notas[0] || "";
    if (!texto) return null;
    return el("div", { class: "faixa-estrategia" },
      el("h2", { class: "quadro-titulo" }, "Sua estratégia de Early Decision"),
      el("p", null, texto.replace(/^Estratégia:\s*/i, ""))
    );
  }

  // Tarefas que a Ana Paula pediu (só aparece se tiver alguma aberta, ou para ela)
  function tarefasPedidas() {
    const quem = AG.nuvem.usuario();
    const ehMae = quem && !quem.aprova;
    const abertas = AG.tarefasPedidas.pendentes();
    if (!abertas.length && !ehMae) return null;
    return el("div", { class: "quadro quadro-tarefas" },
      el("h2", { class: "quadro-titulo" }, ehMae ? "Tarefas para o Gustavo" : "Tarefas que pediram para você"),
      AG.listaTarefasPedidas(abertas.slice(0, 6), { vazio: "Nenhuma tarefa aberta." }),
      el("a", { class: "botao-texto", href: "#/tarefas" }, ehMae ? "Pedir uma tarefa →" : (abertas.length > 6 ? "Ver todas (" + abertas.length + ") →" : "Ver todas →")));
  }

  AG.telas.painel = function (alvo) {
    alvo.appendChild(painelDeEmbarque());
    const est = estrategia();
    if (est) alvo.appendChild(est);
    alvo.appendChild(el("div", { class: "grade-quadros" },
      el("div", { class: "coluna-quadros" }, resumoDas20(), alertaCSS(), tarefasPedidas(), tarefas()),
      el("div", { class: "coluna-quadros" }, resumoIngles())
    ));
  };
})();
