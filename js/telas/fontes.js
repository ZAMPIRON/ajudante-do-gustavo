// =====================================================================
// Tela: Fontes (de onde vieram os dados)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.fontes = function (alvo) {
    const C = AG.modelo.curadoria;
    alvo.appendChild(AG.cabecalhoPagina("Fontes",
      "De onde veio cada informação. Regras e prazos mudam todo ano: confirme sempre no site oficial antes de enviar."));

    alvo.appendChild(AG.secao("Links úteis", AG.listaLinks(C.linksGerais || [])));

    const comFonte = AG.modelo.universidades.filter(function (u) { return u.ingles && u.ingles.fonte; });
    alvo.appendChild(AG.secao("Inglês e prazos (pesquisa de 7/dez/2026)",
      el("ul", { class: "fontes-lista" }, comFonte.map(function (u) {
        return el("li", null,
          el("a", { href: "#/universidade/" + u.id }, u.nome), ": ",
          el("a", { href: u.ingles.fonte, target: "_blank", rel: "noopener" }, u.ingles.fonte.replace(/^https?:\/\/(www\.)?/, "")));
      })),
      { descricao: "Página oficial (ou a melhor que achei) usada para o requisito de inglês de cada faculdade." }));

    alvo.appendChild(AG.secao("Fontes da planilha (aba 5)", AG.renderAba("5. Fontes")));
  };
})();
