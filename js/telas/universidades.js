// =====================================================================
// Tela: Universidades (lista com filtros)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  const ORDENS = {
    prioridade: { nome: "Prioridade da planilha", fn: function (a, b) { return a.prioridade - b.prioridade; } },
    prazo: {
      nome: "Próximo prazo",
      fn: function (a, b) {
        const pa = AG.proximoPrazo(a), pb = AG.proximoPrazo(b);
        if (!pa && !pb) return a.prioridade - b.prioridade;
        if (!pa) return 1;
        if (!pb) return -1;
        return pa.data < pb.data ? -1 : pa.data > pb.data ? 1 : a.prioridade - b.prioridade;
      },
    },
    nota: { nome: "Nota final (aba 0)", fn: function (a, b) { return (Number(b.nota) || 0) - (Number(a.nota) || 0); } },
    custo: { nome: "Custo anual (menor primeiro)", fn: function (a, b) { return (Number(a.custo) || 9e9) - (Number(b.custo) || 9e9); } },
    ingles: {
      nome: "Inglês exigido (menor primeiro)",
      fn: function (a, b) {
        const da = a.ingles && a.ingles.det && a.ingles.regra !== "incentivado" ? a.ingles.det : 0;
        const db = b.ingles && b.ingles.det && b.ingles.regra !== "incentivado" ? b.ingles.det : 0;
        return da - db || a.prioridade - b.prioridade;
      },
    },
  };

  function linhaUniversidade(u) {
    const prox = AG.proximoPrazo(u);
    const prog = AG.progressoChecklist(u);
    const status = AG.statusDe(u);
    return el("a", { class: "uni-linha", href: "#/universidade/" + u.id },
      el("span", { class: "uni-pos", "aria-label": "Prioridade " + u.prioridade }, String(u.prioridade)),
      el("span", { class: "uni-nome" },
        el("strong", null, u.nome),
        el("span", { class: "uni-cidade" }, [u.cidade, u.grupo === "reserva" ? "reserva" : null].filter(Boolean).join(", "))
      ),
      el("span", { class: "uni-prazo" },
        prox ? [el("span", { class: "uni-prazo-data" }, AG.data.curta(prox.data)), AG.chipPrazo(prox.data)] :
          el("span", { class: "uni-sem-prazo" }, u.eventos.length ? "Prazos passaram" : "Sem data fixa")
      ),
      el("span", { class: "uni-ingles" }, AG.seloIngles(u)),
      el("span", { class: "uni-chance", title: "Chance de entrar com bolsa ~100% (estimativa da planilha)" }, u.chance ? String(u.chance).replace(/\s*\(.*\)\s*$/, "") : "—"),
      el("span", { class: "uni-status" }, AG.chipStatus(status)),
      el("span", { class: "uni-progresso" }, AG.barraProgresso(prog.feitos, prog.total, "O que enviar"))
    );
  }

  // Opções do chat para pesquisar uma faculdade inteira (várias buscas na web)
  AG.OPCOES_NIVELAR = { nova: true, pesquisa: true, buscas: 15 };

  // "Adicionar universidade": monta o pedido para o Claude pesquisar e
  // preencher tudo o que as outras faculdades têm (e dar a nota)
  function painelAdicionar() {
    const nome = el("input", { type: "text", class: "campo-texto", id: "nova-uni-nome", placeholder: "Ex.: Carleton College", autocomplete: "off" });
    const pedido = el("textarea", { class: "campo-texto add-uni-pedido", id: "nova-uni-pedido", rows: 12 });
    let editado = false;
    function atualizar() {
      if (editado) return;
      const n = nome.value.trim();
      pedido.value = n ? AG.claudeContexto.pedidoNivelar(n) : "";
    }
    nome.addEventListener("input", atualizar);
    pedido.addEventListener("input", function () { editado = true; });
    const erro = el("p", { class: "add-uni-erro", role: "alert" });
    function conferir() {
      const n = nome.value.trim();
      if (!n) { erro.textContent = "Escreva o nome da faculdade."; nome.focus(); return null; }
      const ja = AG.modelo.universidades.filter(function (u) { return AG.chaveNome(u.nomeCompleto || u.nome) === AG.chaveNome(n); })[0];
      if (ja && !ja.extra) { erro.textContent = "A " + ja.nome + " já está na lista."; return null; }
      erro.textContent = "";
      if (!pedido.value.trim()) atualizar();
      return pedido.value.trim();
    }
    return el("div", { class: "add-uni", id: "add-uni", hidden: true },
      el("h2", { class: "quadro-titulo" }, "Adicionar universidade"),
      el("p", { class: "bloco-desc" }, "O Claude pesquisa nos sites oficiais e preenche tudo o que as outras faculdades têm: as colunas de cada aba da planilha, prazos, inglês, o que enviar e links. Ele dá as notas com a mesma régua e o site calcula a NOTA FINAL e coloca a faculdade no ranking."),
      el("label", { for: "nova-uni-nome", class: "rotulo-campo" }, "Nome da faculdade (em inglês, como no Common App)"),
      nome,
      el("label", { for: "nova-uni-pedido", class: "rotulo-campo" }, "O pedido que vai para o Claude (pode mudar)"),
      pedido,
      erro,
      el("div", { class: "filtros" },
        el("button", { type: "button", class: "botao", onclick: function () {
          const texto = conferir();
          if (texto) AG.chat.abrir(texto, true, AG.OPCOES_NIVELAR);
        } }, "Pesquisar e adicionar com o Claude"),
        el("button", { type: "button", class: "botao botao-secundario", onclick: function (e) {
          const texto = conferir();
          if (!texto) return;
          navigator.clipboard.writeText(texto).then(function () { AG.aviso("Pedido copiado."); }, function () { pedido.select(); AG.aviso("Selecionei o pedido: copie com Ctrl+C."); });
        } }, "Copiar o pedido")),
      el("p", { class: "nota-rodape" }, "Ele faz várias pesquisas na web, então leva alguns minutos e custa mais que uma pergunta normal. Tudo o que ele mudar pode ser desfeito pelo chat ou na página da faculdade."));
  }

  AG.telas.universidades = function (alvo) {
    const filtros = {
      busca: AG.salvo.ler("filtros", "uniBusca", ""),
      grupo: AG.salvo.ler("filtros", "uniGrupo", "todas"),
      status: AG.salvo.ler("filtros", "uniStatus", "todos"),
      ordem: AG.salvo.ler("filtros", "uniOrdem", "prioridade"),
    };

    const painel = painelAdicionar();
    const botaoAdicionar = el("button", { type: "button", class: "botao", "aria-expanded": "false", "aria-controls": "add-uni", onclick: function () {
      painel.hidden = !painel.hidden;
      botaoAdicionar.setAttribute("aria-expanded", painel.hidden ? "false" : "true");
      botaoAdicionar.textContent = painel.hidden ? "+ Adicionar universidade" : "Fechar";
      if (!painel.hidden) document.getElementById("nova-uni-nome").focus();
    } }, "+ Adicionar universidade");
    alvo.appendChild(AG.cabecalhoPagina("Universidades",
      "As 20 que estão no seu Common App e as reservas. Clique numa faculdade para ver o que enviar, os prazos e tudo o que está na planilha.",
      AG.chat ? el("div", { class: "pagina-acoes" }, botaoAdicionar) : null));
    if (AG.chat) alvo.appendChild(painel);

    const busca = el("input", { type: "search", class: "campo-texto", value: filtros.busca, placeholder: "Buscar por nome ou cidade", "aria-label": "Buscar universidade" });
    const grupo = el("select", { class: "campo-select", "aria-label": "Grupo" },
      [["todas", "Todas"], ["common", "As 20 do Common App"], ["reserva", "Reservas"]].map(function (o) {
        return el("option", { value: o[0], selected: o[0] === filtros.grupo ? true : null }, o[1]);
      }));
    const status = el("select", { class: "campo-select", "aria-label": "Status" },
      [["todos", "Qualquer status"]].concat(AG.STATUS.map(function (s) { return [s, s]; })).map(function (o) {
        return el("option", { value: o[0], selected: o[0] === filtros.status ? true : null }, o[1]);
      }));
    const ordem = el("select", { class: "campo-select", "aria-label": "Ordenar por" },
      Object.keys(ORDENS).map(function (k) {
        return el("option", { value: k, selected: k === filtros.ordem ? true : null }, "Ordenar: " + ORDENS[k].nome);
      }));

    const contador = el("p", { class: "contador", "aria-live": "polite" });
    const lista = el("div", { class: "uni-lista" });

    function desenhar() {
      filtros.busca = busca.value;
      filtros.grupo = grupo.value;
      filtros.status = status.value;
      filtros.ordem = ordem.value;
      AG.salvo.escrever("filtros", "uniBusca", filtros.busca || null);
      AG.salvo.escrever("filtros", "uniGrupo", filtros.grupo === "todas" ? null : filtros.grupo);
      AG.salvo.escrever("filtros", "uniStatus", filtros.status === "todos" ? null : filtros.status);
      AG.salvo.escrever("filtros", "uniOrdem", filtros.ordem === "prioridade" ? null : filtros.ordem);

      const termo = AG.semAcento(filtros.busca);
      const itens = AG.modelo.universidades.filter(function (u) {
        if (filtros.grupo !== "todas" && u.grupo !== filtros.grupo) return false;
        if (filtros.status !== "todos" && AG.statusDe(u) !== filtros.status) return false;
        if (termo && AG.semAcento(u.nome + " " + u.cidade + " " + u.curto).indexOf(termo) === -1) return false;
        return true;
      }).sort(ORDENS[filtros.ordem].fn);

      AG.limpar(lista);
      lista.appendChild(el("div", { class: "uni-cab", "aria-hidden": "true" },
        el("span", null, "#"), el("span", null, "Faculdade"), el("span", null, "Próximo prazo"),
        el("span", null, "Inglês"), el("span", null, "Chance c/ bolsa"), el("span", null, "Status"), el("span", null, "Enviado")
      ));
      itens.forEach(function (u) { lista.appendChild(linhaUniversidade(u)); });
      if (!itens.length) lista.appendChild(el("p", { class: "vazio" }, "Nenhuma faculdade com esses filtros. Limpe a busca ou escolha “Todas”."));
      contador.textContent = itens.length + (itens.length === 1 ? " faculdade" : " faculdades");
    }

    [busca, grupo, status, ordem].forEach(function (c) {
      c.addEventListener(c === busca ? "input" : "change", desenhar);
    });

    alvo.appendChild(el("div", { class: "filtros" }, busca, grupo, status, ordem));
    alvo.appendChild(contador);
    alvo.appendChild(lista);
    alvo.appendChild(el("p", { class: "nota-rodape" },
      "Chance com bolsa e nota final são estimativas da sua planilha (29/nov/2026). Inglês: pesquisa de 7/dez/2026 nos sites oficiais."));
    desenhar();
  };
})();
