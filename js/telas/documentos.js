// =====================================================================
// Tela: Documentos (lista-mestra que vale para todas as faculdades)
// Os itens ficam em dados/perfil.js (window.DOCUMENTOS).
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.documentos = function (alvo) {
    const grupos = window.DOCUMENTOS || [];
    const total = grupos.reduce(function (s, g) { return s + g.itens.length; }, 0);
    const resumo = el("div", { class: "resumo-docs" });

    function atualizarResumo() {
      let feitos = 0;
      grupos.forEach(function (g) { g.itens.forEach(function (i) { if (AG.salvo.ler("docs", i.id, false)) feitos++; }); });
      AG.limpar(resumo).appendChild(AG.barraProgresso(feitos, total, "Documentos prontos"));
    }

    alvo.appendChild(AG.cabecalhoPagina("Documentos",
      "O que você precisa ter pronto para todas as faculdades. O que é específico de cada uma está na página dela, em “O que enviar”.",
      resumo));

    alvo.appendChild(el("div", { class: "grade-docs" }, grupos.map(function (g) {
      return el("section", { class: "grupo-docs" },
        el("h2", { class: "bloco-titulo" }, g.grupo),
        el("div", { class: "checklist" }, g.itens.map(function (i) {
          return AG.caixa("docs", i.id, i.texto, i.detalhe || "", atualizarResumo);
        }))
      );
    })));

    alvo.appendChild(AG.secao("Anotações sobre documentos",
      AG.notaSalva("notas", "documentos", "Anotações", "Ex.: tradução do histórico pedida em 10/dez; o banco entrega a carta em 5 dias.")));
    atualizarResumo();
  };
})();
