// =====================================================================
// Tela: Transferência depois dos 2 anos (aba 9 da planilha)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;
  const GRUPO_MARCADAS = "transfBolsa";

  // ---------------------------------------------------------------
  // Lista completa: quem dá bolsa para ESTRANGEIRO TRANSFERIDO
  // (dados/transferencia-bolsa.js)
  // ---------------------------------------------------------------
  function campo(rotulo, valor) {
    if (!valor) return null;
    return el("div", { class: "campo" }, el("dt", null, rotulo), el("dd", null, AG.comLinks(valor)));
  }

  function cartao(f) {
    const marcada = AG.caixa(GRUPO_MARCADAS, f.nome, "Vou aplicar", null, function () { AG.redesenhar(); });
    return el("article", { class: "transf-item tb-item" },
      el("h3", { class: "transf-nome" }, f.nome),
      el("p", { class: "tb-onde" }, [f.onde, f.tipo].filter(Boolean).join(" · ")),
      el("p", { class: "tb-selos" },
        el("span", { class: "chip " + (f.confianca === "confirmado" ? "st-completa" : "st-andamento") },
          f.confianca === "confirmado" ? "Confirmado no site" : "Confirmar por e-mail")),
      el("p", { class: "transf-chance" }, f.politica),
      el("dl", { class: "campos" },
        campo("Quanto cobre", f.cobre),
        campo("Prazo", f.prazo),
        campo("O que fazer", f.dica)),
      AG.detalhes("Anos aceitos, formulários, fontes",
        [el("dl", { class: "campos" },
          campo("Anos / créditos", f.anos),
          campo("Community college", f.cc),
          campo("Formulários", f.formularios),
          campo("Contato", f.contato)),
          f.fontes && f.fontes.length ? AG.listaLinks(f.fontes) : null], false),
      el("div", { class: "tb-marcar" }, marcada));
  }

  function listaBolsa(alvo) {
    const B = window.TRANSFERENCIA_BOLSA;
    if (!B || !B.faculdades) return;
    const todas = B.faculdades;
    const comBolsa = todas.filter(function (f) { return f.nivel < 4; });
    const marcadas = comBolsa.filter(function (f) { return AG.salvo.ler(GRUPO_MARCADAS, f.nome, false); });

    alvo.appendChild(AG.secao("Bolsa até 100% para estrangeiro transferido",
      [
        el("p", { class: "intro-planilha" },
          comBolsa.length + " faculdades dão bolsa para quem chega do community college sendo estrangeiro, e " +
          (todas.length - comBolsa.length) + " famosas que não dão (para você não gastar taxa com elas). " +
          "Pesquisado nos sites oficiais em " + AG.data.curta(B.atualizado) + ". Regras mudam todo ano: confirme o prazo no site antes de mandar."),
        marcadas.length
          ? el("p", { class: "tb-resumo" }, "Você marcou " + marcadas.length + ": " + marcadas.map(function (f) { return f.nome; }).join(", ") + ".")
          : null,
        AG.detalhes("Regras que valem para todas", el("ol", { class: "passos" }, B.regras.map(function (r) { return el("li", null, r); })), false),
      ],
      { id: "bolsa-transferido" }));

    [1, 2, 3].forEach(function (n) {
      const lista = todas.filter(function (f) { return f.nivel === n; });
      if (!lista.length) return;
      alvo.appendChild(AG.secao(B.niveis[n].titulo + " (" + lista.length + ")",
        el("div", { class: "transf-lista" }, lista.map(cartao)),
        { classe: "transf-grupo tb-nivel-" + n, descricao: B.niveis[n].texto, nivel: "h3" }));
    });

    const nao = todas.filter(function (f) { return f.nivel === 4; });
    if (nao.length) {
      alvo.appendChild(AG.secao(B.niveis[4].titulo + " (" + nao.length + ")",
        el("ul", { class: "tb-nao" }, nao.map(function (f) {
          return el("li", null,
            el("strong", null, f.nome), " (" + f.onde + "): " + f.politica + " ",
            f.fontes && f.fontes[0] ? el("a", { href: f.fontes[0].url, target: "_blank", rel: "noopener" }, "fonte") : null);
        })),
        { classe: "transf-grupo tb-nivel-4", descricao: B.niveis[4].texto, nivel: "h3" }));
    }
  }

  AG.telas.transferencia = function (alvo) {
    const T = AG.transferencia;
    alvo.appendChild(AG.cabecalhoPagina("Transferência",
      "Para onde ir depois dos 2 anos de community college, quanto custa e o que fazer para pagar o mínimo.",
      window.TRANSFERENCIA_BOLSA ? el("p", { class: "pagina-acoes" }, el("a", { class: "botao botao-secundario", href: "#/transferencia",
        onclick: function (e) { e.preventDefault(); const d = document.getElementById("bolsa-transferido"); if (d) d.scrollIntoView({ behavior: "smooth" }); } },
        "Ver todas as faculdades com bolsa para transferido")) : null));

    if (T.intro) alvo.appendChild(el("p", { class: "intro-planilha" }, T.intro));
    if (!T.tabela) {
      alvo.appendChild(el("p", { class: "vazio" }, "Não achei a tabela de transferência na planilha (aba 9)."));
      listaBolsa(alvo);
      return;
    }

    // Separa por grupo (1. Pode sair de graça, 2. Pública com bolsa, 3. Cara)
    const grupos = [];
    T.tabela.linhas.forEach(function (l) {
      const g = String(l[0]);
      let atual = grupos.filter(function (x) { return x.nome === g; })[0];
      if (!atual) { atual = { nome: g, linhas: [] }; grupos.push(atual); }
      atual.linhas.push(l);
    });

    const cab = T.tabela.cabecalho;
    function coluna(comeco) {
      return cab.findIndex(function (c) { return AG.semAcento(c).indexOf(AG.semAcento(comeco)) === 0; });
    }
    // Na frente do cartão: o essencial. O resto fica escondido num <details>.
    const frente = [coluna("Bolsa 100%"), coluna("Custo por ano"), coluna("GPA mínimo"), coluna("O que fazer")].filter(function (i) { return i >= 0; });
    grupos.forEach(function (g, i) {
      const cartoes = el("div", { class: "transf-lista" }, g.linhas.map(function (l) {
        const escondidos = [0, 1, 2].concat(frente);
        return el("article", { class: "transf-item" },
          el("h3", { class: "transf-nome" }, String(l[1])),
          el("p", { class: "transf-chance" }, String(l[2] || "")),
          AG.listaCampos(cab, l, cab.map(function (_, k) { return k; }).filter(function (k) { return frente.indexOf(k) === -1; })),
          AG.detalhes("Ver bolsas, GPA de quem entra e fonte", AG.listaCampos(cab, l, escondidos), false)
        );
      }));
      alvo.appendChild(AG.secao(g.nome.replace(/^\d+\.\s*/, ""), cartoes, { classe: "transf-grupo grupo-" + (i + 1) }));
    });

    listaBolsa(alvo);

    if (T.plano.itens.length) {
      alvo.appendChild(AG.secao("Plano para os 2 anos",
        el("ol", { class: "passos" }, T.plano.itens.map(function (t) { return el("li", null, t); })),
        { descricao: "Vale para qualquer universidade da lista." }));
    }
  };
})();
