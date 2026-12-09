// =====================================================================
// ui.js — pedaços de interface reaproveitados pelas telas
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  // Título de página
  AG.cabecalhoPagina = function (titulo, subtitulo, extra) {
    return el("header", { class: "pagina-topo" },
      el("h1", { class: "pagina-titulo" }, titulo),
      subtitulo ? el("p", { class: "pagina-sub" }, subtitulo) : null,
      extra || null
    );
  };

  // Bloco com título
  AG.secao = function (titulo, conteudo, opcoes) {
    opcoes = opcoes || {};
    return el("section", { class: "bloco " + (opcoes.classe || ""), id: opcoes.id || null },
      titulo ? el(opcoes.nivel || "h2", { class: "bloco-titulo" }, titulo) : null,
      opcoes.descricao ? el("p", { class: "bloco-desc" }, opcoes.descricao) : null,
      conteudo
    );
  };

  // <details> nativo: abre e fecha com teclado também
  AG.detalhes = function (titulo, conteudo, aberto, resumoExtra) {
    const d = el("details", { class: "dobra", open: aberto ? true : null },
      el("summary", null, el("span", { class: "dobra-titulo" }, titulo), resumoExtra ? el("span", { class: "dobra-extra" }, resumoExtra) : null),
      el("div", { class: "dobra-corpo" }, conteudo)
    );
    return d;
  };

  // Etiqueta de status (sempre com texto, nunca só cor)
  AG.chipStatus = function (status) {
    return el("span", { class: "chip " + AG.classeStatus(status) }, status);
  };

  // Seletor de status de uma faculdade (salva no navegador)
  AG.seletorStatus = function (u, aoMudar) {
    const atual = AG.statusDe(u);
    const sel = el("select", {
      class: "select-status " + AG.classeStatus(atual),
      "aria-label": "Status da inscrição na " + u.nome,
      onchange: function () {
        AG.salvo.escrever("status", u.id, sel.value === u.statusPlanilha ? null : sel.value);
        sel.className = "select-status " + AG.classeStatus(sel.value);
        AG.aviso("Status salvo: " + u.curto + " → " + sel.value);
        if (aoMudar) aoMudar(sel.value);
      },
    });
    AG.STATUS.forEach(function (s) {
      sel.appendChild(el("option", { value: s, selected: s === atual ? true : null }, s));
    });
    return sel;
  };

  // "faltam 12 dias" com cor de urgência
  AG.chipPrazo = function (iso, feito) {
    if (feito) return el("span", { class: "prazo-chip feito" }, "feito");
    const urg = AG.data.urgencia(iso);
    return el("span", { class: "prazo-chip " + urg }, AG.data.faltam(iso));
  };

  // Botão "Mudar data": abre um campo de data e chama salvar(novaData)
  AG.mudarData = function (atual, rotulo, salvar) {
    const campo = el("input", { type: "date", class: "campo-texto campo-data", value: atual || "", "aria-label": "Nova data: " + rotulo });
    const botao = el("button", { type: "button", class: "botao-texto", "aria-label": "Mudar data: " + rotulo,
      onclick: function () { botao.hidden = true; form.hidden = false; campo.focus(); } }, "Mudar data");
    const form = el("form", { class: "mudar-data-form" },
      campo,
      el("button", { type: "submit", class: "botao" }, "Salvar"),
      el("button", { type: "button", class: "botao-texto", onclick: function () { form.hidden = true; botao.hidden = false; } }, "Cancelar"));
    form.hidden = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!campo.value) { campo.focus(); return; }
      salvar(campo.value);
      AG.aviso("Data alterada.");
      AG.redesenhar();
    });
    return el("span", { class: "mudar-data" }, botao, form);
  };

  // Mudar a data de um prazo (guarda em "ajustesPrazo"; a original continua no arquivo)
  AG.mudarDataPrazo = function (ev) {
    return AG.mudarData(ev.data, ev.texto, function (nova) {
      const aj = Object.assign({}, AG.salvo.ler("ajustesPrazo", ev.id, null), { data: nova, aprox: false });
      const original = ev.original || ev;
      if (nova === original.data) { delete aj.data; delete aj.aprox; }
      AG.salvo.escrever("ajustesPrazo", ev.id, Object.keys(aj).length ? aj : null);
      AG.remontarModelo();
    });
  };

  // Caixinha que lembra se foi marcada
  AG.caixa = function (grupo, id, texto, detalhe, aoMudar) {
    const marcado = !!AG.salvo.ler(grupo, id, false);
    const input = el("input", {
      type: "checkbox",
      checked: marcado ? true : null,
      onchange: function () {
        AG.salvo.escrever(grupo, id, input.checked ? true : null);
        rotulo.classList.toggle("marcado", input.checked);
        if (aoMudar) aoMudar(input.checked);
      },
    });
    const rotulo = el("label", { class: "caixa" + (marcado ? " marcado" : "") },
      input,
      el("span", { class: "caixa-texto" },
        el("span", { class: "caixa-principal" }, texto),
        detalhe ? el("span", { class: "caixa-detalhe" }, detalhe) : null
      )
    );
    return rotulo;
  };

  // Área de texto que salva sozinha
  AG.notaSalva = function (grupo, id, rotulo, placeholder) {
    const estado = el("span", { class: "nota-estado", "aria-live": "polite" }, "");
    const area = el("textarea", {
      class: "nota-area",
      rows: 4,
      placeholder: placeholder || "Escreva aqui…",
      "aria-label": rotulo,
    });
    area.value = AG.salvo.ler(grupo, id, "");
    const salvar = AG.depois(function () {
      const ok = AG.salvo.escrever(grupo, id, area.value.trim() ? area.value : null);
      estado.textContent = ok ? "Salvo " + AG.ondeSalva() : "Não consegui salvar (o navegador bloqueou)";
    }, 500);
    area.addEventListener("input", function () {
      estado.textContent = "Salvando…";
      salvar();
    });
    return el("div", { class: "nota" }, el("label", { class: "nota-rotulo" }, rotulo), area, estado);
  };

  // ---------- Tabelas ----------
  function celula(valor, tag) {
    const td = el(tag || "td");
    if (typeof valor === "number") {
      td.classList.add("num");
      td.textContent = AG.formatarValor(valor);
    } else if (valor !== "" && valor !== null && valor !== undefined) {
      td.appendChild(AG.comLinks(valor));
    }
    return td;
  }

  // cabecalho: lista de textos; linhas: lista de listas
  AG.tabela = function (cabecalho, linhas, opcoes) {
    opcoes = opcoes || {};
    const thead = el("thead", null, el("tr", null, cabecalho.map(function (c) {
      const estreita = String(c).trim() === "#" || String(c).trim() === "";
      return el("th", { scope: "col", class: estreita ? "estreita" : null }, c);
    })));
    const tbody = el("tbody");
    linhas.forEach(function (linha) {
      const tr = el("tr");
      for (let i = 0; i < cabecalho.length; i++) {
        tr.appendChild(celula(linha[i], i === 0 && opcoes.primeiraComoTitulo ? "th" : "td"));
        if (i === 0 && opcoes.primeiraComoTitulo) tr.lastChild.setAttribute("scope", "row");
      }
      tbody.appendChild(tr);
    });
    const t = el("table", { class: "tabela " + (opcoes.classe || "") }, opcoes.legenda ? el("caption", null, opcoes.legenda) : null, thead, tbody);
    return el("div", { class: "tabela-rolagem", tabindex: "0", role: "region", "aria-label": opcoes.legenda || "Tabela" }, t);
  };

  // Lista "rótulo: valor" (para os dados de uma faculdade numa aba)
  AG.listaCampos = function (cabecalho, linha, pular) {
    pular = pular || [];
    const dl = el("dl", { class: "campos" });
    cabecalho.forEach(function (c, i) {
      if (!c || pular.indexOf(i) !== -1) return;
      const v = linha[i];
      if (v === "" || v === null || v === undefined) return;
      dl.appendChild(el("div", { class: "campo" },
        el("dt", null, c),
        el("dd", null, typeof v === "number" ? AG.formatarValor(v) : AG.comLinks(v))
      ));
    });
    return dl;
  };

  // Mostra uma aba inteira da planilha, do jeito que ela é:
  // blocos de tabela, linhas de texto e pares "rótulo | valor".
  AG.renderAba = function (nomeAba, filtro) {
    const linhas = (window.PLANILHA.abas[nomeAba] || []);
    const frag = el("div", { class: "aba-render" });
    let bloco = [];
    const termo = AG.semAcento(filtro || "");

    function contem(linha) {
      if (!termo) return true;
      return linha.some(function (v) { return AG.semAcento(v).indexOf(termo) !== -1; });
    }
    function cheias(l) {
      return l.filter(function (v) { return v !== "" && v !== null; }).length;
    }
    function linhaPar(l) {
      if (!contem(l)) return;
      const vals = l.filter(function (v) { return v !== "" && v !== null; });
      frag.appendChild(el("p", { class: "aba-par" },
        el("strong", null, AG.formatarValor(vals[0])),
        vals.length > 1 ? " " : null,
        vals.slice(1).map(function (v, i) {
          return [i ? "  /  " : "", typeof v === "number" ? AG.formatarValor(v) : AG.comLinks(v)];
        })
      ));
    }
    function fecharBloco() {
      // Linhas do tipo "rótulo | número | nota" antes de uma tabela não são cabeçalho
      while (bloco.length && bloco[0].some(function (v) { return typeof v === "number"; })) {
        linhaPar(bloco.shift());
      }
      if (!bloco.length) return;
      const largura = Math.max.apply(null, bloco.map(function (l) { return l.length; }));
      const maxCheias = Math.max.apply(null, bloco.map(cheias));
      if (bloco.length >= 2 && maxCheias >= 3) {
        const cab = bloco[0].concat(Array(Math.max(0, largura - bloco[0].length)).fill("")).map(String);
        const corpo = bloco.slice(1).filter(contem);
        if (!termo || corpo.length) frag.appendChild(AG.tabela(cab, corpo, { primeiraComoTitulo: false }));
      } else {
        bloco.forEach(linhaPar);
      }
      bloco = [];
    }

    linhas.forEach(function (l) {
      const n = cheias(l);
      if (n === 0) {
        fecharBloco();
      } else if (n === 1 && typeof l[0] === "string" && l[0] !== "") {
        fecharBloco();
        if (contem(l)) frag.appendChild(el("p", { class: "aba-texto" }, AG.comLinks(l[0])));
      } else {
        bloco.push(l);
      }
    });
    fecharBloco();
    if (!frag.childNodes.length) frag.appendChild(el("p", { class: "vazio" }, "Nada encontrado com “" + filtro + "” nesta aba."));
    return frag;
  };

  // Barra fina de progresso (feitos / total)
  AG.barraProgresso = function (feitos, total, rotulo) {
    const pct = total ? Math.round((feitos / total) * 100) : 0;
    return el("div", { class: "progresso", role: "img", "aria-label": rotulo + ": " + feitos + " de " + total },
      el("span", { class: "progresso-trilho" }, el("span", { class: "progresso-cheio", style: { width: pct + "%" } })),
      el("span", { class: "progresso-texto" }, feitos + "/" + total)
    );
  };

  // Comparação do seu Duolingo com o que a faculdade pede
  AG.reguaIngles = function (u) {
    const sit = AG.situacaoIngles(u);
    const nota = AG.seuDuolingo();
    const min = 80, max = 160;
    const pos = function (v) { return Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100)); };
    const regua = el("div", { class: "regua", role: "img",
      "aria-label": "Seu Duolingo " + nota + (u.ingles && u.ingles.det ? "; a faculdade pede " + u.ingles.det : "") },
      el("span", { class: "regua-trilho" }),
      u.ingles && u.ingles.det ? el("span", { class: "regua-alvo", style: { left: pos(u.ingles.det) + "%" } },
        el("span", { class: "regua-rotulo alvo" }, "pedem " + u.ingles.det)) : null,
      el("span", { class: "regua-voce " + sit.codigo, style: { left: pos(nota) + "%" } },
        el("span", { class: "regua-rotulo" }, "você " + nota))
    );
    return regua;
  };

  AG.seloIngles = function (u) {
    const sit = AG.situacaoIngles(u);
    const textos = { ok: "inglês ok", abaixo: "DET " + (u.ingles ? u.ingles.det : "") + "+", opcional: u.ingles && u.ingles.regra === "incentivado" ? "não obrigatório" : "inglês opcional", "sem-nota": "sem nota mínima", confirmar: "confirmar" };
    return el("span", { class: "selo-ingles " + sit.codigo, title: sit.texto }, textos[sit.codigo] || sit.texto);
  };

  // Links externos
  AG.listaLinks = function (links) {
    return el("ul", { class: "links" }, links.map(function (l) {
      return el("li", null, el("a", { href: l.url, target: "_blank", rel: "noopener" }, l.texto),
        el("span", { class: "link-dominio" }, " " + l.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]));
    }));
  };
})();
