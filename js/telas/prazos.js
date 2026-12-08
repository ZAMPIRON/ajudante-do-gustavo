// =====================================================================
// Tela: Prazos (linha do tempo de todos os prazos)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function linhaEvento(ev) {
    const feito = AG.eventoFeito(ev);
    const chip = el("span", { class: "evento-chip" }, AG.chipPrazo(ev.data, feito));
    const caixa = el("input", {
      type: "checkbox",
      checked: feito ? true : null,
      "aria-label": "Marcar como feito: " + (ev.uni ? ev.uni.curto + ", " : "") + ev.texto,
      onchange: function () {
        AG.salvo.escrever("prazosFeitos", ev.id, caixa.checked ? true : null);
        li.classList.toggle("feito", caixa.checked);
        AG.limpar(chip).appendChild(AG.chipPrazo(ev.data, caixa.checked));
      },
    });
    const li = el("li", { class: "evento" + (feito ? " feito" : "") + " urg-" + AG.data.urgencia(ev.data) },
      el("label", { class: "evento-caixa" }, caixa),
      el("div", { class: "evento-corpo" },
        el("p", { class: "evento-titulo" },
          ev.uni ? el("a", { href: "#/universidade/" + ev.uni.id }, ev.uni.nome) : el("strong", null, "Para todas"),
          el("span", { class: "tag-tipo t-" + ev.tipo }, AG.TIPOS_PRAZO[ev.tipo] || ev.tipo),
          ev.uni && ev.uni.grupo === "reserva" ? el("span", { class: "tag-reserva" }, "reserva") : null),
        el("p", { class: "evento-texto" }, ev.texto + (ev.aprox ? " (data aproximada)" : "")),
        ev.detalhe ? el("p", { class: "evento-detalhe" }, ev.detalhe) : null,
        AG.mudarDataPrazo(ev)
      ),
      chip
    );
    return li;
  }

  AG.telas.prazos = function (alvo) {
    alvo.appendChild(AG.cabecalhoPagina("Prazos",
      "Todos os prazos com data, em ordem. Marque a caixinha quando terminar."));

    const grupoSel = el("select", { class: "campo-select", "aria-label": "Faculdades" },
      el("option", { value: "todas" }, "Todas as faculdades"),
      el("option", { value: "common" }, "Só as 20 do Common App"),
      el("option", { value: "reserva" }, "Só as reservas"));
    grupoSel.value = AG.salvo.ler("filtros", "prazoGrupo", "todas");
    const tipoSel = el("select", { class: "campo-select", "aria-label": "Tipo de prazo" },
      el("option", { value: "todos" }, "Todos os tipos"),
      Object.keys(AG.TIPOS_PRAZO).map(function (k) { return el("option", { value: k }, AG.TIPOS_PRAZO[k]); }));
    tipoSel.value = AG.salvo.ler("filtros", "prazoTipo", "todos");
    const passadosCx = el("input", { type: "checkbox", id: "mostrar-passados" });
    passadosCx.checked = !!AG.salvo.ler("filtros", "prazoPassados", false);

    const corpo = el("div", { class: "linha-tempo" });

    function desenhar() {
      AG.salvo.escrever("filtros", "prazoGrupo", grupoSel.value === "todas" ? null : grupoSel.value);
      AG.salvo.escrever("filtros", "prazoTipo", tipoSel.value === "todos" ? null : tipoSel.value);
      AG.salvo.escrever("filtros", "prazoPassados", passadosCx.checked ? true : null);
      AG.limpar(corpo);

      const eventos = AG.modelo.eventos.filter(function (ev) {
        if (grupoSel.value !== "todas" && (!ev.uni || ev.uni.grupo !== grupoSel.value)) {
          if (ev.uni || grupoSel.value === "reserva") return false;
        }
        if (tipoSel.value !== "todos" && ev.tipo !== tipoSel.value) return false;
        if (!passadosCx.checked && AG.data.diasAte(ev.data) < 0) return false;
        return true;
      });

      if (!eventos.length) {
        corpo.appendChild(el("p", { class: "vazio" }, "Nenhum prazo com esses filtros."));
        return;
      }

      // Agrupa por dia, e os dias por mês
      let mesAtual = "", diaAtual = "", listaDia = null;
      eventos.forEach(function (ev) {
        const mes = ev.data.slice(0, 7);
        if (mes !== mesAtual) {
          mesAtual = mes;
          corpo.appendChild(el("h2", { class: "tempo-mes" }, AG.data.mesAno(ev.data)));
        }
        if (ev.data !== diaAtual) {
          diaAtual = ev.data;
          listaDia = el("ul", { class: "eventos" });
          corpo.appendChild(el("div", { class: "tempo-dia" },
            el("div", { class: "tempo-data", "aria-hidden": "true" },
              el("span", { class: "tempo-dia-num" }, String(AG.data.ler(ev.data).getDate())),
              el("span", { class: "tempo-dia-sem" }, AG.data.semana(ev.data))),
            el("div", { class: "tempo-eventos" },
              el("h3", { class: "sr-only" }, AG.data.longa(ev.data)),
              listaDia)
          ));
        }
        listaDia.appendChild(linhaEvento(ev));
      });
    }

    [grupoSel, tipoSel, passadosCx].forEach(function (c) { c.addEventListener("change", desenhar); });

    alvo.appendChild(el("div", { class: "filtros" }, grupoSel, tipoSel,
      el("label", { class: "filtro-caixa", for: "mostrar-passados" }, passadosCx, " Mostrar os que já passaram")));
    alvo.appendChild(corpo);
    alvo.appendChild(el("p", { class: "nota-rodape" },
      "As datas vêm da planilha (29/nov) e da pesquisa de 7/dez/2026. Quando um site oficial discordava da planilha, ficou a data do site e a faculdade mostra um aviso. Confirme sempre no portal de cada uma."));
    desenhar();
  };
})();
