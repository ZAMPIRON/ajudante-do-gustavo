// =====================================================================
// Tela: Perfil (seus números, atividades e cartas)
// Os textos ficam em dados/perfil.js (window.PERFIL).
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.perfil = function (alvo) {
    const P = window.PERFIL || {};
    alvo.appendChild(AG.cabecalhoPagina("Perfil",
      "Seu resumo para preencher o Common App e escrever as redações."));

    // Ficha
    alvo.appendChild(el("section", { class: "ficha" },
      el("div", { class: "ficha-identidade" },
        el("p", { class: "ficha-nome" }, P.nome),
        el("dl", { class: "ficha-dados" },
          el("div", null, el("dt", null, "Cidade"), el("dd", null, P.cidade)),
          el("div", null, el("dt", null, "Escola"), el("dd", null, P.escola)),
          el("div", null, el("dt", null, "Curso que quer"), el("dd", null, P.curso)),
          el("div", null, el("dt", null, "Entrada"), el("dd", null, P.entrada)),
          P.portfolio ? el("div", null, el("dt", null, "Portfólio"), el("dd", null, el("a", { href: "https://" + P.portfolio, target: "_blank", rel: "noopener" }, P.portfolio))) : null
        )
      ),
      el("dl", { class: "ficha-numeros" }, (P.numeros || []).map(function (n) {
        return el("div", { class: "ficha-numero" },
          el("dt", null, n.rotulo),
          el("dd", null, el("span", { class: "ficha-valor" }, n.rotulo === "Duolingo" ? String(AG.seuDuolingo()) : n.valor),
            el("span", { class: "ficha-obs" }, n.obs)));
      }))
    ));

    // Atualizar o Duolingo
    const campoDet = el("input", { type: "number", min: 10, max: 160, step: 5, class: "campo-texto campo-curto", value: AG.seuDuolingo(), id: "campo-det" });
    const formDet = el("form", { class: "form-det" },
      el("label", { for: "campo-det" }, "Refez o Duolingo? Coloque a nota nova:"),
      campoDet,
      el("button", { type: "submit", class: "botao" }, "Salvar nota"));
    formDet.addEventListener("submit", function (e) {
      e.preventDefault();
      const v = Number(campoDet.value);
      if (!v || v < 10 || v > 160) {
        AG.aviso("A nota do Duolingo vai de 10 a 160.");
        return;
      }
      AG.salvo.escrever("perfil", "duolingo", v);
      AG.aviso("Nota salva: " + v + ". As comparações foram atualizadas.");
      AG.irPara(location.hash);
    });
    alvo.appendChild(AG.secao("Duolingo", formDet,
      { descricao: "Todas as comparações de inglês do site usam essa nota." }));

    alvo.appendChild(AG.secao("Atividades para o Common App",
      el("ol", { class: "atividades" }, (P.atividades || []).map(function (a) {
        return el("li", null, el("strong", null, a.titulo), el("span", null, a.texto));
      })),
      { descricao: "O Common App aceita até 10. A ordem aqui é uma sugestão: as que mostram tecnologia e música primeiro." }));

    alvo.appendChild(AG.secao("Cartas de recomendação",
      el("ul", { class: "cartas" }, (P.cartas || []).map(function (c) {
        return el("li", null, el("strong", null, c.quem), el("span", { class: "carta-papel" }, c.papel), el("span", { class: "carta-obs" }, c.obs));
      }))));

    alvo.appendChild(AG.secao("O que te diferencia",
      el("ul", { class: "lista-simples" }, (P.diferenciais || []).map(function (d) { return el("li", null, d); }))));

    alvo.appendChild(AG.secao("Rascunho de ideias para as redações",
      AG.notaSalva("notas", "redacoes", "Ideias", "Ex.: a história do arranjo que você fez para a prova do Guri…")));
  };
})();
