// =====================================================================
// Tela: Minhas inscrições (o artefato "Minhas inscrições – o que falta")
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function csv(valor) {
    const s = String(valor === undefined || valor === null ? "" : valor);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  AG.telas.inscricoes = function (alvo) {
    alvo.appendChild(AG.cabecalhoPagina("Minhas inscrições",
      "O status de cada faculdade e o que falta. Mude o status aqui: ele aparece no painel e em todas as telas."));

    const grupoSel = el("select", { class: "campo-select", "aria-label": "Mostrar" },
      el("option", { value: "todas" }, "Todas (20 + reservas)"),
      el("option", { value: "common" }, "Só as 20 do Common App"),
      el("option", { value: "reserva" }, "Só as reservas"));
    grupoSel.value = AG.salvo.ler("filtros", "inscGrupo", "todas");

    const botaoCSV = el("button", { type: "button", class: "botao botao-secundario" }, "Baixar como planilha (.csv)");
    botaoCSV.addEventListener("click", function () {
      const linhas = [["Prioridade", "Faculdade", "Status", "O que falta (planilha)", "Suas notas", "Prazo", "Resultado sai", "Grupo"]];
      AG.modelo.universidades.forEach(function (u) {
        linhas.push([u.prioridade, u.nome, AG.statusDe(u), u.anotacao, AG.salvo.ler("notasUni", u.id, ""),
          u.prazoTexto, u.resultadoTexto, u.grupo === "common" ? "Common App" : "Reserva"]);
      });
      const texto = "﻿" + linhas.map(function (l) { return l.map(csv).join(";"); }).join("\n");
      AG.baixarArquivo("minhas-inscricoes.csv", texto, "text/csv;charset=utf-8");
    });

    const corpo = el("tbody");
    const tabela = el("div", { class: "tabela-rolagem rolagem-inscricoes", tabindex: "0", role: "region", "aria-label": "Minhas inscrições" },
      el("table", { class: "tabela tabela-inscricoes" },
        el("thead", null, el("tr", null,
          ["#", "Faculdade", "Status", "O que falta", "Próximo prazo", "Resultado sai", "Enviado"].map(function (c) { return el("th", { scope: "col" }, c); }))),
        corpo));

    function desenhar() {
      AG.salvo.escrever("filtros", "inscGrupo", grupoSel.value === "todas" ? null : grupoSel.value);
      AG.limpar(corpo);
      AG.modelo.universidades
        .filter(function (u) { return grupoSel.value === "todas" || u.grupo === grupoSel.value; })
        .forEach(function (u) {
          const prox = AG.proximoPrazo(u);
          const prog = AG.progressoChecklist(u);
          // data-rotulo: no celular a tabela vira cartões e o rótulo aparece antes do valor
          corpo.appendChild(el("tr", null,
            el("td", { class: "num td-pos" }, String(u.prioridade)),
            el("th", { scope: "row", class: "td-nome" },
              el("a", { href: "#/universidade/" + u.id }, u.nome),
              u.grupo === "reserva" ? el("span", { class: "tag-reserva" }, "reserva") : null),
            el("td", { "data-rotulo": "Status", class: "td-status" }, AG.seletorStatus(u)),
            el("td", { class: "td-texto", "data-rotulo": "O que falta" }, u.anotacao || el("span", { class: "fraco" }, "—")),
            el("td", { "data-rotulo": "Próximo prazo" }, prox ? [el("span", { class: "td-data" }, AG.data.curta(prox.data)), " ", AG.chipPrazo(prox.data)] : el("span", { class: "fraco" }, u.prazoTexto || "—")),
            el("td", { class: "td-texto", "data-rotulo": "Resultado sai" }, u.resultadoTexto || "—"),
            el("td", { "data-rotulo": "Enviado" }, AG.barraProgresso(prog.feitos, prog.total, "O que enviar"))
          ));
        });
    }
    grupoSel.addEventListener("change", desenhar);
    desenhar();

    alvo.appendChild(el("div", { class: "filtros" }, grupoSel, botaoCSV));
    alvo.appendChild(tabela);
    alvo.appendChild(el("p", { class: "nota-rodape" },
      "O status começa igual ao do artefato “Minhas inscrições – o que falta”. Quando você muda aqui, a mudança fica salva neste navegador."));
  };
})();
