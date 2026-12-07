// =====================================================================
// Tela: Dinheiro (aba 7 da planilha) + o seu orçamento
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.dinheiro = function (alvo) {
    alvo.appendChild(AG.cabecalhoPagina("Dinheiro e dólar",
      "Quanto vale o dólar agora, e como pagar as despesas estando lá: trabalho no campus, estágio, pesquisa."));

    alvo.appendChild(AG.secao("Dólar agora", AG.conversorDolar(), {
      descricao: "Digite um valor em dólar ou em real: o outro lado aparece na hora. A cotação se atualiza sozinha a cada minuto.",
    }));

    alvo.appendChild(el("div", { class: "faixa-orcamento" },
      el("div", null,
        el("h2", { class: "quadro-titulo" }, "O que já está combinado"),
        el("p", null, "Seus pais conseguem mandar US$ 250 por mês (US$ 3.000 por ano). A bolsa precisa cobrir quase tudo; o trabalho no campus paga as despesas pessoais.")),
      el("div", null,
        el("h2", { class: "quadro-titulo" }, "Regra do visto F-1"),
        el("p", null, "Durante as aulas, só trabalho dentro do campus, até 20 horas por semana. Estágio fora do campus (CPT) só depois do primeiro ano completo."))
    ));

    alvo.appendChild(AG.secao("Da sua planilha (aba 7)", AG.renderAba("7. Como ganhar dinheiro")));
  };
})();
