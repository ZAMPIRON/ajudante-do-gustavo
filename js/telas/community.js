// =====================================================================
// Tela: Plano C — community colleges (aba 8 da planilha)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function num(v) {
    const n = Number(v);
    return isFinite(n) && n > 0 ? n : null;
  }

  // Barra de custo por ano com a marca do orçamento
  function barraCusto(total, orcamento, maximo) {
    if (!total) return el("span", { class: "fraco" }, "—");
    const pct = Math.min(100, (total / maximo) * 100);
    const pctOrc = Math.min(100, (orcamento / maximo) * 100);
    const acima = total > orcamento;
    return el("span", { class: "custo-barra", role: "img",
      "aria-label": "Total por ano " + AG.dolares(total) + (acima ? ", acima" : ", dentro") + " do orçamento de " + AG.dolares(orcamento),
      title: AG.dolares(total) + " por ano" },
      el("span", { class: "custo-trilho" },
        el("span", { class: "custo-cheio" + (acima ? " acima" : ""), style: { width: pct + "%" } }),
        el("span", { class: "custo-orcamento", style: { left: pctOrc + "%" } })),
      el("span", { class: "custo-valor" }, AG.dolares(total))
    );
  }

  AG.telas.community = function (alvo) {
    const CC = AG.community;
    alvo.appendChild(AG.cabecalhoPagina("Plano C: community colleges",
      "Dois anos baratos numa community college e depois transferir para uma universidade. Ordem e notas da aba 8 da sua planilha."));

    if (CC.titulo) alvo.appendChild(el("p", { class: "intro-planilha" }, CC.titulo));

    const r = CC.ranking;
    if (!r) {
      alvo.appendChild(el("p", { class: "vazio" }, "Não achei a tabela de community colleges na planilha (aba 8)."));
      return;
    }
    const iTotal = r.cabecalho.findIndex(function (c) { return /^Total estimado/i.test(c); });
    const iFalta = r.cabecalho.findIndex(function (c) { return /^Falta pagar/i.test(c); });
    const totais = r.linhas.map(function (l) { return num(l[iTotal]); }).filter(Boolean);
    const maximo = Math.max.apply(null, totais.concat([1]));

    // A planilha supõe US$ 4.500 de trabalho + US$ 10.000 da família.
    // Aqui você pode mudar esses valores e ver o que muda.
    const campoTrabalho = el("input", { type: "number", min: 0, step: 500, class: "campo-texto campo-curto", id: "cc-trabalho",
      value: AG.salvo.ler("orcamentoCC", "trabalho", 4500) });
    const campoFamilia = el("input", { type: "number", min: 0, step: 500, class: "campo-texto campo-curto", id: "cc-familia",
      value: AG.salvo.ler("orcamentoCC", "familia", 10000) });
    const totalOrcamento = el("strong");
    alvo.appendChild(el("form", { class: "orcamento-cc", onsubmit: function (e) { e.preventDefault(); } },
      el("p", { class: "orcamento-titulo" }, "Com quanto você conta por ano"),
      el("label", { for: "cc-trabalho" }, "Trabalho no campus (US$)"), campoTrabalho,
      el("label", { for: "cc-familia" }, "Família (US$)"), campoFamilia,
      el("span", { class: "orcamento-total" }, "Total: ", totalOrcamento),
      el("p", { class: "orcamento-obs" },
        "A planilha usou US$ 4.500 + US$ 10.000. Na aba 1 a família manda US$ 250 por mês (US$ 3.000 por ano): coloque 3000 para ver como fica.")
    ));

    const legenda = el("div", { class: "legenda-custo" });
    const lista = el("div", { class: "cc-lista" });
    alvo.appendChild(legenda);
    alvo.appendChild(lista);

    function desenhar() {
      const trabalho = Math.max(0, Number(campoTrabalho.value) || 0);
      const familia = Math.max(0, Number(campoFamilia.value) || 0);
      AG.salvo.escrever("orcamentoCC", "trabalho", trabalho === 4500 ? null : trabalho);
      AG.salvo.escrever("orcamentoCC", "familia", familia === 10000 ? null : familia);
      const orcamento = trabalho + familia;
      totalOrcamento.textContent = AG.dolares(orcamento) + " por ano";
      const maxEscala = Math.max(maximo, orcamento);

      AG.limpar(legenda);
      AG.anexar(legenda, [
        el("span", { class: "legenda-item" }, el("span", { class: "legenda-cor custo-cor" }), "Custo total por ano"),
        el("span", { class: "legenda-item" }, el("span", { class: "legenda-linha" }), "Seu orçamento: " + AG.dolares(orcamento) + " por ano"),
        el("span", { class: "legenda-obs" }, "Clique numa community college para ver tudo dela."),
      ]);

      const abertos = {};
      lista.querySelectorAll("details[open]").forEach(function (d) { abertos[d.dataset.nome] = true; });
      AG.limpar(lista);
      r.linhas.forEach(function (l) {
        const nome = String(l[1]);
        const chave = AG.chaveNome(nome);
        const total = num(l[iTotal]);
        const falta = total ? total - orcamento : null;
        const extras = [];
        const custo = CC.indices.custo[chave];
        const musica = CC.indices.musica[chave];
        const viagem = CC.indices.viagem[chave];
        const idMapa = AG.ccNoMapa ? AG.ccNoMapa(nome) : null;
        if (idMapa) extras.push(el("p", { class: "uni-mapa-link" }, el("a", { href: "#/mapa/cc-" + idMapa }, "Ver no mapa 3D")));
        extras.push(el("h3", { class: "cc-sub" }, "Ficha"), AG.listaCampos(r.cabecalho, l, [0, 1, iFalta]));
        if (custo) extras.push(el("h3", { class: "cc-sub" }, "Custo de vida e aluguel"), AG.listaCampos(CC.custoVida.cabecalho, custo, [0]));
        if (musica) extras.push(el("h3", { class: "cc-sub" }, "Música"), AG.listaCampos(CC.musica.cabecalho, musica, [0]));
        if (viagem) extras.push(el("h3", { class: "cc-sub" }, "Viagem e cidade"), AG.listaCampos(CC.viagem.cabecalho, viagem, [0]));

        const resumo = el("span", { class: "cc-resumo" },
          el("span", { class: "cc-pos" }, String(l[0])),
          el("span", { class: "cc-nome" }, el("strong", null, nome), el("span", { class: "cc-onde" }, String(l[3] || ""))),
          el("span", { class: "cc-nota", title: "Nota final (0–10)" }, AG.formatarValor(l[2])),
          barraCusto(total, orcamento, maxEscala),
          el("span", { class: "cc-falta" + (falta > 0 ? " falta" : "") },
            falta === null ? "—" : falta > 0 ? "faltam " + AG.dolares(falta) : "cabe (sobram " + AG.dolares(-falta) + ")"),
          el("span", { class: "cc-abrir", "aria-hidden": "true" })
        );
        lista.appendChild(el("details", { class: "cc-item", "data-nome": chave, open: abertos[chave] ? true : null },
          el("summary", null, resumo), el("div", { class: "cc-corpo" }, extras)));
      });
    }
    campoTrabalho.addEventListener("input", AG.depois(desenhar, 250));
    campoFamilia.addEventListener("input", AG.depois(desenhar, 250));
    desenhar();

    if (CC.comoAplicar.passos.length) {
      alvo.appendChild(AG.secao(CC.comoAplicar.titulo.replace(/^COMO APLICAR/i, "Como aplicar"),
        el("ol", { class: "passos" }, CC.comoAplicar.passos.map(function (p) {
          return el("li", null, p.replace(/^\d+\.\s*/, ""));
        }))));
    }

    alvo.appendChild(AG.secao("Todas as tabelas da aba 8",
      el("div", { class: "dobras" },
        AG.detalhes("Ranking completo", AG.tabela(r.cabecalho, r.linhas)),
        CC.custoVida ? AG.detalhes("Custo de vida e aluguel", el("div", null, el("p", { class: "bloco-desc" }, CC.tituloCusto), AG.tabela(CC.custoVida.cabecalho, CC.custoVida.linhas))) : null,
        CC.musica ? AG.detalhes("Música", el("div", null, el("p", { class: "bloco-desc" }, CC.tituloMusica), AG.tabela(CC.musica.cabecalho, CC.musica.linhas))) : null,
        CC.viagem ? AG.detalhes("Viagem e cidade", el("div", null, el("p", { class: "bloco-desc" }, CC.tituloViagem), AG.tabela(CC.viagem.cabecalho, CC.viagem.linhas))) : null
      )));
  };
})();
