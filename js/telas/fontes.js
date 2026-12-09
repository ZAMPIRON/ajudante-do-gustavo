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

    alvo.appendChild(AG.secao("Mapa (posições conferidas em 9/dez/2026)",
      el("ul", { class: "fontes-lista" },
        el("li", null, "Faculdades: ", el("a", { href: "https://www.wikidata.org", target: "_blank", rel: "noopener" }, "Wikidata"),
          " (coordenadas de cada faculdade), conferido com o artigo da Wikipédia em inglês de cada uma. As duas fontes diferem no máximo ~300 m, sempre dentro do campus. A Reed veio do ",
          el("a", { href: "https://www.openstreetmap.org", target: "_blank", rel: "noopener" }, "OpenStreetMap"), "."),
        el("li", null, "Community colleges (Plano C): Wikidata conferido com a Wikipédia. Jamestown, Herkimer, Houston e Austin vêm do OpenStreetMap (na Wikipédia a Jamestown apontava para o campus de Olean e a Herkimer ficava ~1 km fora; Houston e Austin têm vários campi: usei o principal). Ordem, nota, custo e viagem vêm da aba 8 da planilha."),
        el("li", null, "Aeroportos: Wikidata, pelo código IATA de cada aeroporto."),
        el("li", null, "Imagens: satélite e mapa de ruas da Esri (World Imagery e World Street Map). Globo 3D: ",
          el("a", { href: "https://maplibre.org", target: "_blank", rel: "noopener" }, "MapLibre GL"), " (código aberto)."),
        el("li", null, "Distâncias: calculadas em linha reta sobre a Terra (fórmula de haversine). De carro ou de avião o caminho é maior.")),
      { descricao: "As coordenadas ficam em dados/mapa.js." }));

    alvo.appendChild(AG.secao("Fontes da planilha (aba 5)", AG.renderAba("5. Fontes")));
  };
})();
