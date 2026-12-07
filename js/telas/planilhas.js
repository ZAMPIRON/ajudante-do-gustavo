// =====================================================================
// Tela: Planilhas originais (cada aba, do jeito que está)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.planilhas = function (alvo, params) {
    const P = window.PLANILHA;
    const ordem = P.ordem || Object.keys(P.abas);
    let indice = Number(params[0]);
    if (!(indice >= 0 && indice < ordem.length)) indice = 0;
    const nomeAba = ordem[indice];

    alvo.appendChild(AG.cabecalhoPagina("Planilhas originais",
      "Todas as abas da sua planilha do Google Sheets e o artefato Minhas inscrições, sem cortar nada. Gerado em " +
        AG.data.longa(P.geradoEm) + " a partir de " + P.arquivo + "."));

    alvo.appendChild(el("nav", { class: "abas-planilha", "aria-label": "Abas da planilha" },
      ordem.map(function (nome, i) {
        return el("a", { href: "#/planilhas/" + i, class: "aba-link" + (i === indice ? " ativa" : ""), "aria-current": i === indice ? "page" : null }, nome);
      })));

    const busca = el("input", { type: "search", class: "campo-texto", placeholder: "Filtrar linhas desta aba", "aria-label": "Filtrar linhas" });
    const corpo = el("div", { class: "aba-corpo" });
    function desenhar() {
      AG.limpar(corpo).appendChild(AG.renderAba(nomeAba, busca.value));
    }
    busca.addEventListener("input", AG.depois(desenhar, 200));
    alvo.appendChild(el("div", { class: "filtros" }, busca));
    alvo.appendChild(el("h2", { class: "aba-nome" }, nomeAba));
    alvo.appendChild(corpo);
    desenhar();
  };
})();
