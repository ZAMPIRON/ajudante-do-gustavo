// =====================================================================
// claude.js — conversar com o Claude dentro do site
// ---------------------------------------------------------------------
// Usa a API da Anthropic direto do navegador, com a SUA chave da API
// (console.anthropic.com). A chave fica só neste navegador, numa
// gaveta separada que não entra no backup.
// O Claude lê seus dados (claude-ferramentas.js) e pode mudar o que está
// salvo no site. Cada resposta que mudou algo ganha um botão "Desfazer".
// A biblioteca oficial (@anthropic-ai/sdk) é carregada da internet na
// primeira mensagem, então o chat precisa de internet.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  const SDK_URL = "https://esm.sh/@anthropic-ai/sdk@1.17.0";
  const CHAVE_CONFIG = "ajudante-do-gustavo:claude";
  const CHAVE_CONVERSA = "ajudante-do-gustavo:conversa";
  const MAX_VOLTAS = 16; // quantas idas e voltas com ferramentas numa resposta

  const MODELOS = [
    { id: "claude-opus-5-5", nome: "Claude Opus 5.5 (o melhor, padrão)" },
    { id: "claude-sonnet-5-5", nome: "Claude Sonnet 5.5 (mais rápido, mais barato)" },
    { id: "claude-haiku-5-5", nome: "Claude Haiku 5.5 (o mais barato)" },
  ];

  const SUGESTOES = [
    "O que eu preciso fazer essa semana?",
    "Revise minha lista do Common App e me diga o que mudar",
    "Confira no site oficial o prazo da Davidson e atualize",
    "Marque a Grinnell como enviada",
  ];

  // ---------------------------------------------------------------
  // Guardar configuração e conversa
  // ---------------------------------------------------------------
  function lerJSON(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch (e) {
      return padrao;
    }
  }
  function gravarJSON(chave, valor) {
    try {
      if (valor === null) localStorage.removeItem(chave);
      else localStorage.setItem(chave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function config() {
    return Object.assign({ chave: "", modelo: MODELOS[0].id, pesquisa: true }, lerJSON(CHAVE_CONFIG, {}));
  }

  // conversa = { sistema, modelo, pesquisa, mensagens (formato da API), exibir (o que aparece na tela) }
  let conversa = lerJSON(CHAVE_CONVERSA, null);
  function salvarConversa() {
    if (!conversa) return gravarJSON(CHAVE_CONVERSA, null);
    if (!gravarJSON(CHAVE_CONVERSA, conversa)) {
      AG.aviso("A conversa ficou grande demais para salvar. Comece uma nova quando puder.");
    }
  }

  // ---------------------------------------------------------------
  // Biblioteca da Anthropic
  // ---------------------------------------------------------------
  let sdkCarregando = null;
  function carregarSDK() {
    if (!sdkCarregando) {
      sdkCarregando = import(SDK_URL).then(function (m) { return m.default; }).catch(function (e) {
        sdkCarregando = null;
        throw e;
      });
    }
    return sdkCarregando;
  }

  // ---------------------------------------------------------------
  // Markdown simples -> elementos (sem innerHTML)
  // ---------------------------------------------------------------
  function inline(texto) {
    const frag = document.createDocumentFragment();
    const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|\*[^*\s][^*]*\*)/g;
    let ultimo = 0;
    let m;
    while ((m = re.exec(texto)) !== null) {
      if (m.index > ultimo) frag.appendChild(AG.comLinks(texto.slice(ultimo, m.index)));
      const t = m[0];
      if (t.indexOf("**") === 0) frag.appendChild(el("strong", null, t.slice(2, -2)));
      else if (t.charAt(0) === "`") frag.appendChild(el("code", null, t.slice(1, -1)));
      else if (t.charAt(0) === "[") frag.appendChild(el("a", { href: m[2], target: "_blank", rel: "noopener" }, t.slice(1, t.indexOf("]("))));
      else frag.appendChild(el("em", null, t.slice(1, -1)));
      ultimo = m.index + t.length;
    }
    if (ultimo < texto.length) frag.appendChild(AG.comLinks(texto.slice(ultimo)));
    return frag;
  }

  function markdown(texto) {
    const raiz = el("div", { class: "chat-md" });
    const linhas = String(texto || "").replace(/\r/g, "").split("\n");
    let lista = null;
    let tipoLista = "";
    let paragrafo = [];
    function fecharParagrafo() {
      if (paragrafo.length) {
        const p = el("p");
        paragrafo.forEach(function (l, i) {
          if (i) p.appendChild(el("br"));
          p.appendChild(inline(l));
        });
        raiz.appendChild(p);
        paragrafo = [];
      }
    }
    function fecharLista() { lista = null; tipoLista = ""; }
    linhas.forEach(function (l) {
      const marcador = l.match(/^\s*([-*•]|\d+[.)])\s+(.*)$/);
      const titulo = l.match(/^#{1,4}\s+(.*)$/);
      if (!l.trim()) { fecharParagrafo(); fecharLista(); return; }
      if (titulo) { fecharParagrafo(); fecharLista(); raiz.appendChild(el("p", { class: "chat-md-titulo" }, inline(titulo[1]))); return; }
      if (marcador) {
        fecharParagrafo();
        const tipo = /\d/.test(marcador[1]) ? "ol" : "ul";
        if (!lista || tipoLista !== tipo) { lista = el(tipo); tipoLista = tipo; raiz.appendChild(lista); }
        lista.appendChild(el("li", null, inline(marcador[2])));
        return;
      }
      if (lista && /^\s{2,}/.test(l)) { lista.lastChild.appendChild(document.createTextNode(" ")); lista.lastChild.appendChild(inline(l.trim())); return; }
      fecharLista();
      paragrafo.push(l);
    });
    fecharParagrafo();
    return raiz;
  }

  // ---------------------------------------------------------------
  // Interface
  // ---------------------------------------------------------------
  const ui = {};
  let ocupado = false;
  let streamAtual = null;
  let pararPedido = false;

  function montarInterface() {
    ui.abrir = el("button", { type: "button", class: "chat-abrir", "aria-controls": "chat", "aria-expanded": "false" },
      el("span", { class: "chat-abrir-icone", "aria-hidden": "true" }, "✦"),
      el("span", { class: "chat-abrir-texto" }, "Falar com o Claude"));
    ui.abrir.addEventListener("click", function () { alternar(true); });

    ui.titulo = el("h2", { id: "chat-titulo", class: "chat-titulo" }, "Claude");
    ui.modelo = el("p", { class: "chat-modelo" });
    ui.botaoNova = el("button", { type: "button", class: "chat-botao-topo" }, "Nova conversa");
    ui.botaoNova.addEventListener("click", novaConversa);
    ui.botaoConfig = el("button", { type: "button", class: "chat-botao-topo", "aria-expanded": "false" }, "Configurar");
    ui.botaoConfig.addEventListener("click", function () { mostrarConfig(ui.config.hidden); });
    ui.fechar = el("button", { type: "button", class: "chat-botao-topo chat-fechar", "aria-label": "Fechar o chat" }, "Fechar");
    ui.fechar.addEventListener("click", function () { alternar(false); });

    ui.config = montarConfig();
    ui.mensagens = el("div", { class: "chat-mensagens", role: "log", "aria-live": "polite", "aria-label": "Conversa com o Claude" });

    ui.campo = el("textarea", {
      class: "chat-campo", rows: 2, "aria-label": "Mensagem para o Claude",
      placeholder: "Pergunte ou peça uma mudança. Ex.: “o prazo da Bates mudou para 8/jan”",
    });
    ui.campo.addEventListener("keydown", function (e) {
      const toque = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (e.key === "Enter" && !e.shiftKey && !toque && !e.isComposing) {
        e.preventDefault();
        enviar();
      }
    });
    ui.campo.addEventListener("input", ajustarAltura);
    ui.enviar = el("button", { type: "submit", class: "botao chat-enviar" }, "Enviar");
    ui.form = el("form", { class: "chat-form" }, ui.campo, ui.enviar);
    ui.form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (ocupado) parar();
      else enviar();
    });

    ui.painel = el("section", { id: "chat", class: "chat", role: "dialog", "aria-labelledby": "chat-titulo", hidden: true },
      el("header", { class: "chat-topo" },
        el("div", { class: "chat-topo-nome" }, ui.titulo, ui.modelo),
        el("div", { class: "chat-topo-botoes" }, ui.botaoNova, ui.botaoConfig, ui.fechar)),
      ui.config,
      ui.mensagens,
      ui.form
    );
    ui.painel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") alternar(false);
    });

    document.body.appendChild(ui.abrir);
    document.body.appendChild(ui.painel);
    redesenharConversa();
    atualizarTopo();
  }

  function ajustarAltura() {
    ui.campo.style.height = "auto";
    ui.campo.style.height = Math.min(ui.campo.scrollHeight, 180) + "px";
  }

  function montarConfig() {
    const cfg = config();
    const chave = el("input", { type: "password", class: "campo-texto", id: "chat-chave", autocomplete: "off", spellcheck: "false",
      placeholder: "sk-ant-…", value: cfg.chave });
    const mostrar = el("button", { type: "button", class: "botao-icone" }, "Mostrar");
    mostrar.addEventListener("click", function () {
      chave.type = chave.type === "password" ? "text" : "password";
      mostrar.textContent = chave.type === "password" ? "Mostrar" : "Esconder";
    });
    const modelo = el("select", { class: "campo-select", id: "chat-modelo" },
      MODELOS.map(function (m) { return el("option", { value: m.id, selected: m.id === cfg.modelo ? true : null }, m.nome); }));
    const pesquisa = el("input", { type: "checkbox", id: "chat-pesquisa", checked: cfg.pesquisa ? true : null });
    const estado = el("p", { class: "nota-estado", "aria-live": "polite" });

    const salvar = el("button", { type: "button", class: "botao" }, "Salvar");
    salvar.addEventListener("click", function () {
      const novo = { chave: chave.value.trim(), modelo: modelo.value, pesquisa: pesquisa.checked };
      gravarJSON(CHAVE_CONFIG, novo);
      estado.textContent = novo.chave ? "Salvo neste navegador." : "Salvo, mas sem chave o chat não funciona.";
      atualizarTopo();
      if (novo.chave) setTimeout(function () { mostrarConfig(false); ui.campo.focus(); }, 500);
    });
    const apagar = el("button", { type: "button", class: "botao botao-perigo" }, "Apagar a chave");
    apagar.addEventListener("click", function () {
      chave.value = "";
      gravarJSON(CHAVE_CONFIG, Object.assign(config(), { chave: "" }));
      estado.textContent = "Chave apagada deste navegador.";
    });

    return el("div", { class: "chat-config", hidden: true },
      el("label", { class: "nota-rotulo", for: "chat-chave" }, "Sua chave da API da Anthropic"),
      el("div", { class: "chat-config-linha" }, chave, mostrar),
      el("p", { class: "chat-config-ajuda" },
        "Crie em ", el("a", { href: "https://console.anthropic.com/settings/keys", target: "_blank", rel: "noopener" }, "console.anthropic.com → API Keys"),
        ". A API é cobrada à parte do plano do claude.ai: uma conversa curta custa centavos de dólar, e pesquisar na web custa um pouco mais. ",
        "A chave fica só neste navegador e não vai no backup. Não use este chat num computador que não é seu."),
      el("label", { class: "nota-rotulo", for: "chat-modelo" }, "Modelo"),
      modelo,
      el("label", { class: "filtro-caixa chat-config-caixa" }, pesquisa, "Deixar o Claude pesquisar na web (sites oficiais das faculdades)"),
      el("p", { class: "chat-config-ajuda" }, "Modelo e pesquisa valem a partir da próxima conversa."),
      el("div", { class: "filtros" }, salvar, apagar),
      estado
    );
  }

  function mostrarConfig(sim) {
    ui.config.hidden = !sim;
    ui.botaoConfig.setAttribute("aria-expanded", sim ? "true" : "false");
    ui.botaoConfig.textContent = sim ? "Voltar ao chat" : "Configurar";
    if (sim) ui.config.querySelector("input").focus();
  }

  function atualizarTopo() {
    const modeloId = conversa ? conversa.modelo : config().modelo;
    const m = MODELOS.filter(function (x) { return x.id === modeloId; })[0];
    ui.modelo.textContent = (m ? m.nome.replace(/ \(.*\)$/, "") : modeloId) + (conversa && !conversa.pesquisa ? " · sem pesquisa" : "");
  }

  function alternar(abrir) {
    ui.painel.hidden = !abrir;
    ui.abrir.setAttribute("aria-expanded", abrir ? "true" : "false");
    document.body.classList.toggle("chat-aberto", abrir);
    if (abrir) {
      if (!config().chave) mostrarConfig(true);
      else ui.campo.focus();
      rolarParaBaixo();
    } else {
      ui.abrir.focus();
    }
  }

  function rolarParaBaixo() {
    ui.mensagens.scrollTop = ui.mensagens.scrollHeight;
  }

  // ---------- Mensagens na tela ----------
  function bolhaUsuario(texto) {
    return el("div", { class: "chat-msg chat-msg-voce" }, el("p", { class: "sr-only" }, "Você:"), el("p", null, texto));
  }
  function bolhaClaude(texto) {
    return el("div", { class: "chat-msg chat-msg-claude" }, el("p", { class: "sr-only" }, "Claude:"), markdown(texto));
  }
  function linhaAcao(texto, tipo) {
    return el("p", { class: "chat-acao chat-acao-" + (tipo || "feito") }, texto);
  }

  function itemNaTela(item) {
    if (item.tipo === "voce") return bolhaUsuario(item.texto);
    if (item.tipo === "claude") return bolhaClaude(item.texto);
    if (item.tipo === "acao") return linhaAcao(item.texto, "feito");
    if (item.tipo === "busca") return linhaAcao(item.texto, "busca");
    if (item.tipo === "erro") return linhaAcao(item.texto, "erro");
    if (item.tipo === "nota") return linhaAcao(item.texto, "nota");
    return null;
  }

  function boasVindas() {
    const cfg = config();
    return el("div", { class: "chat-vazio" },
      el("p", { class: "chat-vazio-titulo" }, "Oi, Gustavo."),
      el("p", null, "Eu vejo tudo o que está no site: a planilha, os prazos, os status e a sua lista do Common App. ",
        "Posso responder dúvidas e mudar coisas aqui (status, prazos, notas, faculdades novas). Tudo pode ser desfeito."),
      cfg.chave ? null : el("p", null, el("strong", null, "Antes de começar: "), "cole sua chave da API em ",
        el("button", { type: "button", class: "botao-icone", onclick: function () { mostrarConfig(true); } }, "Configurar"), "."),
      el("div", { class: "chat-sugestoes" }, SUGESTOES.map(function (s) {
        return el("button", { type: "button", class: "chat-sugestao", onclick: function () { ui.campo.value = s; enviar(); } }, s);
      }))
    );
  }

  function redesenharConversa() {
    AG.limpar(ui.mensagens);
    if (!conversa || !conversa.exibir.length) {
      ui.mensagens.appendChild(boasVindas());
      return;
    }
    conversa.exibir.forEach(function (item) {
      const no = itemNaTela(item);
      if (no) ui.mensagens.appendChild(no);
    });
    rolarParaBaixo();
  }

  function mostrar(item) {
    if (!conversa) return;
    conversa.exibir.push(item);
    const vazio = ui.mensagens.querySelector(".chat-vazio");
    if (vazio) vazio.remove();
    const no = itemNaTela(item);
    if (no) ui.mensagens.appendChild(no);
    rolarParaBaixo();
    return no;
  }

  function novaConversa() {
    if (ocupado) return;
    if (conversa && conversa.exibir.length && !confirm("Começar uma conversa nova? A conversa atual some (o que o Claude mudou no site continua).")) return;
    conversa = null;
    salvarConversa();
    redesenharConversa();
    atualizarTopo();
    ui.campo.focus();
  }

  function setOcupado(sim) {
    ocupado = sim;
    ui.enviar.textContent = sim ? "Parar" : "Enviar";
    ui.enviar.classList.toggle("chat-parar", sim);
    ui.painel.classList.toggle("chat-ocupado", sim);
  }

  function parar() {
    pararPedido = true;
    if (streamAtual) streamAtual.abort();
  }

  // ---------- Erros em português ----------
  function explicarErro(Anthropic, err) {
    if (Anthropic && err instanceof Anthropic.APIUserAbortError) return "Parado.";
    if (Anthropic && err instanceof Anthropic.AuthenticationError) return "A chave da API não funcionou. Confira em Configurar.";
    if (Anthropic && err instanceof Anthropic.PermissionDeniedError) return "A chave não tem permissão para este modelo. Tente outro modelo em Configurar.";
    if (Anthropic && err instanceof Anthropic.RateLimitError) return "Muitas mensagens seguidas. Espere um minuto e tente de novo.";
    if (Anthropic && err instanceof Anthropic.BadRequestError) return "A API recusou o pedido: " + err.message;
    if (Anthropic && err instanceof Anthropic.APIConnectionError) return "Não consegui falar com a API. Você está sem internet?";
    if (Anthropic && err instanceof Anthropic.InternalServerError) return "Os servidores da Anthropic estão ocupados (" + err.status + "). Tente de novo daqui a pouco.";
    if (Anthropic && err instanceof Anthropic.APIError) return "Erro da API (" + err.status + "): " + err.message;
    return "Algo deu errado: " + (err && err.message ? err.message : String(err));
  }

  // ---------------------------------------------------------------
  // Conversa com a API
  // ---------------------------------------------------------------
  // opcoes (do botão "Adicionar universidade"): { pesquisa: true, buscas: 15 }
  let opcoesGuardadas = null; // do botão, se a pessoa ainda tinha que colar a chave
  async function enviar(textoPronto, opcoes) {
    opcoes = opcoes || opcoesGuardadas || {};
    const texto = (typeof textoPronto === "string" ? textoPronto : ui.campo.value).trim();
    if (!texto || ocupado) return;
    const cfg = config();
    if (!cfg.chave) {
      mostrarConfig(true);
      return;
    }
    ui.campo.value = "";
    ajustarAltura();
    opcoesGuardadas = null;

    if (!conversa) {
      // Instruções e dados de base ficam fixos na conversa inteira
      // (assim o começo da conversa é sempre igual e a API reaproveita o cache)
      const pesquisa = opcoes.pesquisa || cfg.pesquisa;
      conversa = { sistema: AG.claudeContexto.sistema({ pesquisa: pesquisa }), modelo: cfg.modelo, pesquisa: pesquisa, buscas: opcoes.buscas || 5, mensagens: [], exibir: [] };
      atualizarTopo();
    }
    const gravador = AG.salvo.gravador();
    document.querySelectorAll(".chat-desfazer").forEach(function (b) { b.remove(); });

    mostrar({ tipo: "voce", texto: texto });
    conversa.mensagens.push({ role: "user", content: [
      { type: "text", text: AG.claudeContexto.estado() },
      { type: "text", text: texto },
    ] });
    salvarConversa();

    setOcupado(true);
    pararPedido = false;
    let mudou = false;
    let Anthropic = null;
    try {
      Anthropic = await carregarSDK();
      mudou = await responder(Anthropic, cfg);
    } catch (err) {
      console.error(err);
      if (!Anthropic) mostrar({ tipo: "erro", texto: "Não consegui carregar a biblioteca do Claude. O chat precisa de internet." });
      else mostrar({ tipo: "erro", texto: explicarErro(Anthropic, err) });
    } finally {
      streamAtual = null;
      gravador.parar();
      setOcupado(false);
      salvarConversa();
    }

    if (mudou) {
      const botao = el("button", { type: "button", class: "botao-icone chat-desfazer" }, "Desfazer o que o Claude mudou nesta resposta");
      botao.addEventListener("click", function () {
        gravador.desfazer();
        botao.remove();
        mostrar({ tipo: "nota", texto: "Mudanças desfeitas." });
        salvarConversa();
        AG.redesenhar();
      });
      ui.mensagens.appendChild(botao);
      rolarParaBaixo();
    }
    if (!ui.painel.hidden && !(window.matchMedia && window.matchMedia("(pointer: coarse)").matches)) ui.campo.focus();
  }

  // Faz o pedido, executa as ferramentas e repete até o Claude terminar.
  // Devolve true se alguma coisa no site mudou.
  async function responder(Anthropic, cfg) {
    const client = new Anthropic({ apiKey: cfg.chave, dangerouslyAllowBrowser: true });
    const ferramentas = AG.claudeFerramentas.definicoes(conversa.pesquisa, conversa.buscas);
    let mudou = false;
    let falhasSeguidas = 0;

    for (let volta = 0; volta < MAX_VOLTAS; volta++) {
      // Bolha que vai sendo escrita enquanto a resposta chega
      let textoAoVivo = "";
      let houveOutroBloco = false; // pesquisa ou ação entre dois textos vira parágrafo novo
      const bolha = el("div", { class: "chat-msg chat-msg-claude chat-escrevendo" }, el("p", { class: "chat-pensando" }, "Pensando…"));
      ui.mensagens.appendChild(bolha);
      rolarParaBaixo();

      const stream = client.beta.messages.stream({
        model: conversa.modelo,
        max_tokens: 64000,
        system: conversa.sistema,
        tools: ferramentas,
        messages: conversa.mensagens,
        thinking: { type: "adaptive" },
        output_config: { effort: "medium" },
        cache_control: { type: "ephemeral" },
        // Se o modelo recusar por engano, a API tenta de novo num modelo parecido
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
      streamAtual = stream;

      stream.on("streamEvent", function (ev) {
        if (ev.type === "content_block_start") {
          if (ev.content_block.type !== "text") houveOutroBloco = true;
          else if (houveOutroBloco && textoAoVivo) { textoAoVivo += "\n\n"; houveOutroBloco = false; }
          if (ev.content_block.type === "server_tool_use") {
            const p = bolha.querySelector(".chat-pensando") || bolha.appendChild(el("p", { class: "chat-pensando" }));
            p.textContent = "Pesquisando na web…";
          }
          if (ev.content_block.type === "tool_use") {
            const p = bolha.querySelector(".chat-pensando") || bolha.appendChild(el("p", { class: "chat-pensando" }));
            p.textContent = "Mudando no site…";
          }
        }
      });
      stream.on("text", function (delta) {
        textoAoVivo += delta;
        AG.limpar(bolha).appendChild(markdown(textoAoVivo));
        rolarParaBaixo();
      });

      let msg;
      try {
        msg = await stream.finalMessage();
        falhasSeguidas = 0;
      } catch (err) {
        bolha.remove();
        // Erros da API (chave, limite, servidor) e o botão Parar sobem;
        // conexão caída no meio ou JSON de ferramenta ilegível: tenta de novo (até 2 vezes)
        if (pararPedido || err instanceof Anthropic.APIError || falhasSeguidas++ >= 2) throw err;
        continue;
      }
      bolha.remove();

      const usos = msg.content.filter(function (b) { return b.type === "tool_use"; });

      if (msg.stop_reason === "max_tokens" && usos.length) {
        mostrar({ tipo: "erro", texto: "A resposta ficou longa demais e foi cortada no meio de uma ação. Peça de novo em partes menores." });
        return mudou;
      }
      if (msg.stop_reason === "refusal") {
        if (msg.content.length && !usos.length) conversa.mensagens.push({ role: "assistant", content: msg.content });
        mostrarTextos(msg);
        mostrar({ tipo: "erro", texto: "O Claude não quis responder esse pedido. Tente explicar de outro jeito." });
        return mudou;
      }

      conversa.mensagens.push({ role: "assistant", content: msg.content });
      mostrarTextos(msg);

      if (msg.stop_reason === "pause_turn") continue; // pesquisa longa: continua de onde parou
      if (msg.stop_reason !== "tool_use" || !usos.length) break;

      const resultados = usos.map(function (uso) {
        const r = AG.claudeFerramentas.executar(uso.name, uso.input);
        if (r.acao) mostrar({ tipo: r.erro ? "erro" : "acao", texto: r.acao });
        if (r.erro) console.warn("Ferramenta", uso.name, r.texto);
        if (r.mudou) mudou = true;
        const bloco = { type: "tool_result", tool_use_id: uso.id, content: r.texto };
        if (r.erro) bloco.is_error = true;
        return bloco;
      });
      conversa.mensagens.push({ role: "user", content: resultados });
      salvarConversa();
      if (mudou) AG.redesenhar();
      if (pararPedido) {
        mostrar({ tipo: "nota", texto: "Parado." });
        return mudou;
      }
    }
    return mudou;
  }

  // Mostra o texto final e as pesquisas feitas numa resposta
  function mostrarTextos(msg) {
    msg.content.forEach(function (b) {
      if (b.type === "server_tool_use" && b.name === "web_search" && b.input && b.input.query) {
        mostrar({ tipo: "busca", texto: "Pesquisou: " + b.input.query });
      }
    });
    // Blocos de texto seguidos (citações) se juntam; um bloco de outro tipo no meio vira parágrafo
    let texto = "";
    let outro = false;
    msg.content.forEach(function (b) {
      if (b.type !== "text") { outro = true; return; }
      if (outro && texto) texto += "\n\n";
      texto += b.text;
      outro = false;
    });
    texto = texto.trim();
    if (texto) mostrar({ tipo: "claude", texto: texto });
  }

  // ---------------------------------------------------------------
  // Para as telas usarem: AG.chat.abrir("texto", enviarJa)
  // ---------------------------------------------------------------
  AG.chat = {
    // opcoes.nova: começa uma conversa nova (pergunta antes se já tem uma)
    // opcoes.pesquisa / opcoes.buscas: liga a pesquisa na web para essa conversa
    abrir: function (texto, enviarJa, opcoes) {
      opcoes = opcoes || {};
      if (opcoes.nova && conversa && conversa.exibir.length) {
        if (ocupado) { alternar(true); return; }
        if (!confirm("Isso começa uma conversa nova com o Claude. A conversa atual some (o que ele mudou no site continua). Continuar?")) return;
        conversa = null;
        salvarConversa();
        redesenharConversa();
      }
      if (opcoes.nova) atualizarTopo();
      alternar(true);
      if (texto) {
        if (enviarJa && config().chave) enviar(texto, opcoes);
        else {
          ui.campo.value = texto;
          ajustarAltura();
          ui.campo.focus();
          if (enviarJa && !config().chave) { opcoesGuardadas = opcoes; mostrarConfig(true); }
        }
      }
    },
  };

  window.addEventListener("DOMContentLoaded", montarInterface);
})();
