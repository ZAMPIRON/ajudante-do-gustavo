// =====================================================================
// Tela: Transferência depois dos 2 anos (aba 9 da planilha)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.transferencia = function (alvo) {
    const T = AG.transferencia;
    alvo.appendChild(AG.cabecalhoPagina("Transferência",
      "Para onde ir depois dos 2 anos de community college, quanto custa e o que fazer para pagar o mínimo."));

    if (T.intro) alvo.appendChild(el("p", { class: "intro-planilha" }, T.intro));
    if (!T.tabela) {
      alvo.appendChild(el("p", { class: "vazio" }, "Não achei a tabela de transferência na planilha (aba 9)."));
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

    if (T.plano.itens.length) {
      alvo.appendChild(AG.secao("Plano para os 2 anos",
        el("ol", { class: "passos" }, T.plano.itens.map(function (t) { return el("li", null, t); })),
        { descricao: "Vale para qualquer universidade da lista." }));
    }
  };
})();
