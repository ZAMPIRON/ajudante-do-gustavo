// =====================================================================
// nuvem.js — login, sincronização entre aparelhos e aprovações
// ---------------------------------------------------------------------
// Só liga se config-nuvem.js tiver o firebaseConfig. Sem ele, o site
// funciona como antes: tudo fica só neste navegador.
//
// Como funciona:
//   • Login pelo Firebase Authentication (e-mail e senha). Cada pessoa da
//     lista de config-nuvem.js escolhe o próprio nome e digita a senha.
//   • Cada coisa salva no site (status, caixinhas, notas...) vira um
//     documento na coleção "dados" do Firestore. Todo aparelho logado
//     escuta essa coleção e recebe as mudanças na hora.
//   • Quem não aprova (a Ana Paula) muda o site na hora, e cada mudança
//     vira um pedido na coleção "mudancas". Quem aprova (o Gustavo) vê
//     o aviso e escolhe: Aprovar (mantém) ou Recusar (volta ao que era).
//   • Grupos que só valem neste aparelho (filtros das telas, preferências
//     do conversor de dólar) não vão para a nuvem.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;
  const CFG = window.CONFIG_NUVEM || {};
  const VERSAO_FIREBASE = "13.4.0";
  const GRUPOS_LOCAIS = ["filtros", "cambio"];
  // Sincronizam, mas não viram pedido de aprovação (têm aviso próprio)
  const GRUPOS_SEM_APROVACAO = ["tarefasPedidas", "respostasTarefa"];
  const CHAVE_ULTIMO = "ajudante-do-gustavo:ultimo-login";

  const ativa = !!(CFG.firebase && CFG.firebase.apiKey && CFG.firebase.projectId && (CFG.usuarios || []).length);

  let fb = null; // módulos do Firebase
  let auth = null;
  let db = null;
  let usuario = null; // { id, nome, email, aprova }
  let mudancas = []; // as últimas, mais nova primeiro
  let minhasPendentes = {}; // "grupo~chave" -> { id, antes }
  let situacao = "desligada"; // conectando | ok | offline | erro
  let erroTexto = "";
  let appDesenhada = false;
  let desenharApp = null;
  const ouvintesMudancas = [];

  function json(v) {
    return v === undefined || v === null ? null : JSON.stringify(v);
  }
  function deJson(t) {
    if (t === null || t === undefined || t === "") return undefined;
    try { return JSON.parse(t); } catch (e) { return undefined; }
  }
  function idDoc(grupo, chave) {
    return encodeURIComponent(grupo) + "~" + encodeURIComponent(chave);
  }
  function cortar(texto, max) {
    const s = String(texto || "").replace(/\s+/g, " ").trim();
    return s.length > max ? s.slice(0, max) + "…" : s;
  }
  function usuarioPorEmail(email) {
    const e = String(email || "").toLowerCase();
    return (CFG.usuarios || []).filter(function (u) { return String(u.email).toLowerCase() === e; })[0] || null;
  }

  // ---------------------------------------------------------------
  // Frases para os avisos ("marcou “Formulário CSS” na Grinnell")
  // ---------------------------------------------------------------
  function nomeUni(id) {
    const u = AG.modelo.porId[id];
    return u ? u.curto || u.nome : id;
  }
  function acharEvento(id) {
    return AG.modelo.eventos.concat(AG.modelo.eventosOcultos).filter(function (e) { return e.id === id; })[0] || null;
  }
  function textoDocumento(id) {
    let achado = id;
    (window.DOCUMENTOS || []).forEach(function (g) {
      g.itens.forEach(function (i) { if (i.id === id) achado = i.texto; });
    });
    return achado;
  }
  function porChave(lista, chave) {
    const mapa = {};
    (lista || []).forEach(function (x, i) { mapa[x[chave] !== undefined ? x[chave] : "i" + i] = x; });
    return mapa;
  }

  function descrever(grupo, chave, antes, depois) {
    const uniId = String(chave).split(":")[0];
    const rotaUni = AG.modelo.porId[uniId] ? "universidade/" + uniId : null;
    switch (grupo) {
      case "status":
        return { texto: depois ? "mudou o status da " + nomeUni(chave) + " para “" + depois + "”" : "voltou o status da " + nomeUni(chave) + " para o da planilha", rota: rotaUni };
      case "checklist": {
        const u = AG.modelo.porId[uniId];
        const item = u ? AG.checklistDe(u).filter(function (i) { return i.id === chave; })[0] : null;
        return { texto: (depois ? "marcou como feito" : "desmarcou") + " “" + (item ? item.texto : chave) + "” na " + nomeUni(uniId), rota: rotaUni };
      }
      case "prazosFeitos": {
        const ev = acharEvento(chave);
        return { texto: (depois ? "marcou como feito" : "desmarcou") + " o prazo “" + (ev ? ev.texto : chave) + "”" + (ev && ev.uni ? " da " + ev.uni.curto : ""), rota: "prazos" };
      }
      case "docs":
        return { texto: (depois ? "marcou como pronto" : "desmarcou") + " o documento “" + textoDocumento(chave) + "”", rota: "documentos" };
      case "notasUni":
        return { texto: depois ? "escreveu nas notas da " + nomeUni(chave) + ": “" + cortar(depois, 140) + "”" : "apagou as notas da " + nomeUni(chave), rota: rotaUni };
      case "tarefas": {
        const a = antes || [];
        const b = depois || [];
        const frases = [];
        const textosA = a.map(function (t) { return t.texto; });
        const textosB = b.map(function (t) { return t.texto; });
        b.forEach(function (t) {
          const velho = a.filter(function (x) { return x.texto === t.texto; })[0];
          if (!velho) frases.push("adicionou a tarefa “" + cortar(t.texto, 80) + "”");
          else if (!!velho.feito !== !!t.feito) frases.push((t.feito ? "marcou como feita" : "desmarcou") + " a tarefa “" + cortar(t.texto, 80) + "”");
        });
        a.forEach(function (t) {
          if (textosB.indexOf(t.texto) === -1) frases.push("apagou a tarefa “" + cortar(t.texto, 80) + "”");
        });
        return { texto: frases.join("; ") || (textosA.join() !== textosB.join() ? "reorganizou as tarefas" : "mexeu nas tarefas"), rota: "painel" };
      }
      case "anotacoes": {
        const a = porChave(antes, "id");
        const b = porChave(depois, "id");
        const frases = [];
        Object.keys(b).forEach(function (k) {
          if (!a[k]) frases.push("criou a anotação “" + cortar(b[k].titulo || "sem título", 60) + "”");
          else if (a[k].titulo !== b[k].titulo || a[k].texto !== b[k].texto) frases.push("editou a anotação “" + cortar(b[k].titulo || "sem título", 60) + "”: “" + cortar(b[k].texto, 120) + "”");
        });
        Object.keys(a).forEach(function (k) {
          if (!b[k]) frases.push("apagou a anotação “" + cortar(a[k].titulo || "sem título", 60) + "”");
        });
        return { texto: frases.join("; ") || "mexeu nas anotações", rota: "anotacoes" };
      }
      case "perfil":
        if (chave === "duolingo") return { texto: depois ? "mudou a nota do Duolingo para " + depois : "apagou a nota do Duolingo salva", rota: "perfil" };
        return { texto: "mudou o perfil", rota: "perfil" };
      case "commonapp":
        return { texto: depois ? "atualizou a lista do Common App (" + ((depois.itens || []).length) + " faculdades)" : "apagou a lista do Common App salva", rota: "commonapp" };
      case "ajustesUni": {
        const a = antes || {};
        const b = depois || {};
        const campos = Object.keys(Object.assign({}, a, b)).filter(function (k) { return JSON.stringify(a[k]) !== JSON.stringify(b[k]); });
        const rotulos = campos.map(function (k) {
          if (/^ingles/.test(k)) return "o inglês";
          return (AG.CAMPOS_AJUSTAVEIS[k] || k).toLowerCase();
        }).filter(function (r, i, l) { return l.indexOf(r) === i; });
        const valor = campos.length === 1 && b[campos[0]] !== undefined ? ": “" + cortar(b[campos[0]], 100) + "”" : "";
        return { texto: (depois ? "mudou " + rotulos.join(", ") + " da " + nomeUni(chave) + valor : "voltou a " + nomeUni(chave) + " ao original da planilha"), rota: rotaUni };
      }
      case "ajustesPrazo": {
        const ev = acharEvento(chave);
        const nome = ev ? "“" + (ev.original ? ev.original.texto : ev.texto) + "”" + (ev.uni ? " da " + ev.uni.curto : "") : chave;
        if (depois && depois.oculto) return { texto: "escondeu o prazo " + nome, rota: "prazos" };
        if (!depois) return { texto: "voltou o prazo " + nome + " ao original", rota: "prazos" };
        return { texto: "mudou o prazo " + nome + (depois.data ? " para " + AG.data.curta(depois.data) : ""), rota: "prazos" };
      }
      case "extras": {
        const a = porChave(antes, "id");
        const b = porChave(depois, "id");
        const frases = [];
        if (chave === "universidades") {
          Object.keys(b).forEach(function (k) {
            if (!a[k]) frases.push("adicionou a faculdade " + b[k].nome);
            else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) frases.push("mudou os dados da " + (b[k].curto || b[k].nome));
          });
          Object.keys(a).forEach(function (k) { if (!b[k]) frases.push("tirou a faculdade " + a[k].nome); });
          return { texto: frases.join("; ") || "mexeu nas faculdades adicionadas", rota: "universidades" };
        }
        if (chave === "prazos") {
          Object.keys(b).forEach(function (k) {
            if (!a[k]) frases.push("adicionou o prazo “" + cortar(b[k].texto, 80) + "” (" + AG.data.curta(b[k].data) + (b[k].uniId ? ", " + nomeUni(b[k].uniId) : "") + ")");
            else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) frases.push("mudou o prazo “" + cortar(b[k].texto, 80) + "”");
          });
          Object.keys(a).forEach(function (k) { if (!b[k]) frases.push("apagou o prazo “" + cortar(a[k].texto, 80) + "”"); });
          return { texto: frases.join("; ") || "mexeu nos prazos adicionados", rota: "prazos" };
        }
        return { texto: "mudou " + chave, rota: null };
      }
      case "orcamentoCC":
        return { texto: "mudou o orçamento do plano C (" + chave + (depois ? ": " + depois : " voltou ao padrão") + ")", rota: "community" };
      case "transfBolsa":
        return { texto: (depois ? "marcou " : "desmarcou ") + chave + " como “vou aplicar” na transferência", rota: "transferencia" };
      default:
        return { texto: "mudou " + grupo + " / " + chave, rota: null };
    }
  }

  // ---------------------------------------------------------------
  // Firebase
  // ---------------------------------------------------------------
  async function carregarFirebase() {
    const base = "https://www.gstatic.com/firebasejs/" + VERSAO_FIREBASE + "/";
    // CFG.modulosDeTeste: só para testar o site com um Firebase de mentira
    const urls = CFG.modulosDeTeste || [base + "firebase-app.js", base + "firebase-auth.js", base + "firebase-firestore.js"];
    const modulos = await Promise.all(urls.map(function (u) { return import(u); }));
    fb = { app: modulos[0], auth: modulos[1], fs: modulos[2] };
    const app = fb.app.initializeApp(CFG.firebase);
    auth = fb.auth.getAuth(app);
    try {
      // Guarda uma cópia no aparelho: abre rápido e aguenta ficar sem internet
      db = fb.fs.initializeFirestore(app, { localCache: fb.fs.persistentLocalCache({ tabManager: fb.fs.persistentMultipleTabManager() }) });
    } catch (e) {
      db = fb.fs.getFirestore(app);
    }
  }

  // Manda uma mudança feita aqui para a nuvem
  function enviar(grupo, chave, antes, depois) {
    if (!usuario || !db || GRUPOS_LOCAIS.indexOf(grupo) !== -1) return;
    const fs = fb.fs;
    const ref = fs.doc(db, "dados", idDoc(grupo, chave));
    const pedido = depois === undefined
      ? fs.deleteDoc(ref)
      : fs.setDoc(ref, { grupo: grupo, chave: chave, valor: json(depois), por: usuario.id, em: fs.serverTimestamp() });
    pedido.catch(erroDeEscrita);
    if (!usuario.aprova && GRUPOS_SEM_APROVACAO.indexOf(grupo) === -1) registrarMudanca(grupo, chave, antes, depois);
  }

  function erroDeEscrita(e) {
    console.error(e);
    situacao = "erro";
    erroTexto = e && e.code === "permission-denied"
      ? "A nuvem recusou a mudança (regras do Firestore). Veja o README."
      : "Não consegui salvar na nuvem: " + (e && e.message ? e.message : e);
    atualizarRodape();
    AG.aviso(erroTexto);
  }

  // Ana Paula mudou algo: vira (ou atualiza) um pedido de aprovação
  function registrarMudanca(grupo, chave, antes, depois) {
    const fs = fb.fs;
    const k = grupo + "~" + chave;
    const pendente = minhasPendentes[k];
    const original = pendente ? pendente.antes : antes;
    if (JSON.stringify(original) === JSON.stringify(depois)) {
      // Ela voltou ao que era: o pedido some
      if (pendente) fs.deleteDoc(fs.doc(db, "mudancas", pendente.id)).catch(erroDeEscrita);
      delete minhasPendentes[k];
      return;
    }
    const d = descrever(grupo, chave, original, depois);
    const dados = {
      grupo: grupo, chave: chave, antes: json(original), depois: json(depois),
      descricao: d.texto, rota: d.rota || "",
      por: usuario.id, porNome: usuario.nome, email: String(usuario.email).toLowerCase(),
      status: "pendente", quando: new Date().toISOString(), em: fs.serverTimestamp(),
    };
    if (pendente) {
      fs.updateDoc(fs.doc(db, "mudancas", pendente.id), dados).catch(erroDeEscrita);
    } else {
      const ref = fs.doc(fs.collection(db, "mudancas"));
      minhasPendentes[k] = { id: ref.id, antes: original };
      fs.setDoc(ref, dados).catch(erroDeEscrita);
    }
  }

  // Na primeira vez do Gustavo: manda o que já está neste navegador
  async function enviarTudoLocal() {
    const fs = fb.fs;
    const dados = AG.salvo.tudo();
    const itens = [];
    Object.keys(dados).forEach(function (g) {
      if (GRUPOS_LOCAIS.indexOf(g) !== -1) return;
      Object.keys(dados[g]).forEach(function (c) { itens.push({ g: g, c: c, v: dados[g][c] }); });
    });
    for (let i = 0; i < itens.length; i += 400) {
      const lote = fs.writeBatch(db);
      itens.slice(i, i + 400).forEach(function (x) {
        lote.set(fs.doc(db, "dados", idDoc(x.g, x.c)), { grupo: x.g, chave: x.c, valor: json(x.v), por: usuario.id, em: fs.serverTimestamp() });
      });
      await lote.commit();
    }
    return itens.length;
  }

  // ---------- Redesenhar quando chega coisa do outro aparelho ----------
  let redesenhoPendente = false;
  function digitando() {
    const a = document.activeElement;
    return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && (a.type !== "checkbox" && a.type !== "radio");
  }
  const agendarRedesenho = AG.depois(function () {
    if (!appDesenhada) return;
    if (digitando()) { redesenhoPendente = true; return; }
    redesenhoPendente = false;
    AG.redesenhar();
  }, 300);
  document.addEventListener("focusout", function () {
    if (redesenhoPendente) setTimeout(function () { if (!digitando() && redesenhoPendente) { redesenhoPendente = false; AG.redesenhar(); } }, 50);
  });

  function ouvirDados() {
    const fs = fb.fs;
    let carregado = false;
    return new Promise(function (resolver) {
      // Sem internet e sem cópia: abre com o que está no navegador depois de 8 s
      const espera = setTimeout(function () {
        if (carregado) return;
        carregado = true;
        situacao = "offline";
        resolver();
      }, 8000);
      fs.onSnapshot(fs.collection(db, "dados"), { includeMetadataChanges: true }, function (snap) {
        situacao = snap.metadata.fromCache ? "offline" : "ok";
        atualizarRodape();
        if (!carregado) {
          if (snap.metadata.fromCache && snap.empty) return; // espera a resposta do servidor
          carregado = true;
          clearTimeout(espera);
          primeiraCarga(snap).then(resolver, function (e) { erroDeEscrita(e); resolver(); });
          return;
        }
        let mudou = false;
        snap.docChanges().forEach(function (ch) {
          if (ch.doc.metadata.hasPendingWrites) return; // eco do que eu mesmo mandei
          const d = ch.doc.data();
          if (!d.grupo || GRUPOS_LOCAIS.indexOf(d.grupo) !== -1) return;
          const novo = ch.type === "removed" ? undefined : deJson(d.valor);
          if (d.grupo === "tarefasPedidas") avisarTarefa(AG.salvo.ler(d.grupo, d.chave, undefined), novo);
          if (d.grupo === "respostasTarefa") avisarResposta(AG.salvo.ler(d.grupo, d.chave, undefined), novo);
          AG.salvo.aplicarRemoto(d.grupo, d.chave, novo);
          mudou = true;
        });
        if (mudou) agendarRedesenho();
      }, function (e) {
        console.error(e);
        situacao = "erro";
        erroTexto = e.code === "permission-denied"
          ? "Este login não tem permissão para ler os dados. Confira as regras do Firestore (README)."
          : "A sincronização parou: " + e.message;
        atualizarRodape();
        if (!carregado) { carregado = true; clearTimeout(espera); resolver(); }
      });
    });
  }

  async function primeiraCarga(snap) {
    const dados = {};
    snap.docs.forEach(function (d) {
      const x = d.data();
      if (!x.grupo || GRUPOS_LOCAIS.indexOf(x.grupo) !== -1) return;
      const v = deJson(x.valor);
      if (v === undefined) return;
      dados[x.grupo] = dados[x.grupo] || {};
      dados[x.grupo][x.chave] = v;
    });
    const local = AG.salvo.tudo();
    const temLocal = Object.keys(local).some(function (g) { return GRUPOS_LOCAIS.indexOf(g) === -1; });
    if (snap.empty && temLocal && usuario.aprova) {
      const n = await enviarTudoLocal();
      AG.aviso("Mandei para a nuvem o que estava neste navegador (" + n + " itens).");
      return;
    }
    AG.salvo.substituirPorRemoto(dados, GRUPOS_LOCAIS);
  }

  function ouvirMudancas() {
    const fs = fb.fs;
    let primeira = true;
    const q = fs.query(fs.collection(db, "mudancas"), fs.orderBy("quando", "desc"), fs.limit(200));
    fs.onSnapshot(q, function (snap) {
      mudancas = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      minhasPendentes = {};
      mudancas.forEach(function (m) {
        if (m.por === usuario.id && m.status === "pendente") minhasPendentes[m.grupo + "~" + m.chave] = { id: m.id, antes: deJson(m.antes) };
      });
      if (!primeira && usuario.aprova) {
        snap.docChanges().forEach(function (ch) {
          const m = ch.doc.data();
          if (ch.type === "added" && m.status === "pendente" && m.por !== usuario.id) notificar(m);
        });
      }
      primeira = false;
      ouvintesMudancas.forEach(function (fn) { fn(); });
      if (appDesenhada) {
        AG.atualizarMenu();
        if (AG.rotaAtual() === "aprovacoes") agendarRedesenho();
      }
    }, function (e) {
      console.error(e);
    });
  }

  function notificar(m) {
    avisarTexto(m.porNome + " " + m.descricao, "#/aprovacoes", "mudanca-" + m.quando);
  }

  // Tarefa pedida que chegou do outro aparelho: nova (para o Gustavo) ou feita (para quem pediu)
  function avisarTarefa(antes, depois) {
    if (!usuario || !depois) return;
    if (!antes && depois.por !== usuario.id && usuario.aprova) {
      avisarTexto((depois.porNome || "Alguém") + " pediu uma tarefa: “" + cortar(depois.texto, 120) + "”", "#/tarefas", "tarefa-" + depois.criadaEm);
    } else if (antes && !antes.feita && depois.feita && depois.por === usuario.id) {
      avisarTexto((depois.feitaPor || "O Gustavo") + " fez a tarefa: “" + cortar(depois.texto, 120) + "”", "#/tarefas", "feita-" + depois.feitaEm);
    }
  }

  // Resposta nova numa tarefa, escrita no outro aparelho por outra pessoa
  function avisarResposta(antes, depois) {
    if (!usuario || antes || !depois || depois.por === usuario.id) return;
    const t = AG.salvo.ler("tarefasPedidas", depois.tarefa, null);
    avisarTexto((depois.porNome || "Alguém") + " respondeu" + (t ? " à tarefa “" + cortar(t.texto, 60) + "”" : "") +
      ": “" + cortar(depois.texto, 120) + "”", "#/tarefas", "resposta-" + depois.em);
  }

  function avisarTexto(texto, rota, tag) {
    AG.aviso(texto);
    try {
      if (window.Notification && Notification.permission === "granted" && document.hidden) {
        const n = new Notification("Ajudante do Gustavo", { body: texto, tag: tag });
        n.onclick = function () { window.focus(); location.hash = rota; n.close(); };
      }
    } catch (e) { /* celular sem suporte: fica o aviso dentro do site */ }
  }

  // ---------------------------------------------------------------
  // Tela de login
  // ---------------------------------------------------------------
  function telaCheia(conteudo) {
    let caixa = document.getElementById("login");
    if (!caixa) {
      caixa = el("div", { id: "login", class: "login" });
      document.body.appendChild(caixa);
    }
    AG.limpar(caixa);
    caixa.appendChild(el("div", { class: "login-cartao" },
      el("p", { class: "login-marca" }, "Ajudante do Gustavo"),
      conteudo));
    document.body.classList.add("sem-login");
    return caixa;
  }

  function mostrarCarregando(texto) {
    telaCheia(el("p", { class: "login-carregando", role: "status" }, texto));
  }

  function mostrarLogin(mensagem) {
    let escolhido = localStorage.getItem(CHAVE_ULTIMO) || CFG.usuarios[0].id;
    const botoes = {};
    const quem = el("div", { class: "login-quem", role: "radiogroup", "aria-label": "Quem está entrando?" });
    CFG.usuarios.forEach(function (u) {
      botoes[u.id] = el("button", {
        type: "button", role: "radio", class: "login-pessoa",
        onclick: function () { escolhido = u.id; marcar(); senha.focus(); },
      }, u.nome);
      quem.appendChild(botoes[u.id]);
    });
    function marcar() {
      Object.keys(botoes).forEach(function (id) {
        botoes[id].classList.toggle("ativo", id === escolhido);
        botoes[id].setAttribute("aria-checked", id === escolhido ? "true" : "false");
      });
    }
    const senha = el("input", { type: "password", id: "login-senha", class: "campo-texto", autocomplete: "current-password", required: true });
    const erro = el("p", { class: "login-erro", role: "alert" }, mensagem || "");
    const entrar = el("button", { type: "submit", class: "botao login-entrar" }, "Entrar");
    const form = el("form", { class: "login-form" },
      el("h1", { class: "login-titulo" }, "Quem está entrando?"),
      quem,
      el("label", { for: "login-senha", class: "login-rotulo" }, "Senha"),
      senha,
      erro,
      entrar);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const u = CFG.usuarios.filter(function (x) { return x.id === escolhido; })[0];
      if (!u || !senha.value) return;
      entrar.disabled = true;
      entrar.textContent = "Entrando…";
      erro.textContent = "";
      localStorage.setItem(CHAVE_ULTIMO, u.id);
      fb.auth.signInWithEmailAndPassword(auth, u.email, senha.value).catch(function (e) {
        entrar.disabled = false;
        entrar.textContent = "Entrar";
        erro.textContent = explicarErroLogin(e);
        senha.select();
      });
    });
    telaCheia(form);
    marcar();
    senha.focus();
  }

  function explicarErroLogin(e) {
    const c = (e && e.code) || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "Senha errada. Confira se escolheu o nome certo.";
    if (/too-many-requests/.test(c)) return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
    if (/network-request-failed/.test(c)) return "Sem conexão com a internet.";
    if (/operation-not-allowed/.test(c)) return "O login por e-mail e senha está desligado no Firebase (veja o README).";
    if (/api-key|configuration-not-found|invalid-api-key/.test(c)) return "O Firebase não está configurado direito em config-nuvem.js (veja o README).";
    if (/user-disabled/.test(c)) return "Este login foi desativado no Firebase.";
    return "Não consegui entrar: " + (e && e.message ? e.message : e);
  }

  function mostrarErroConexao(e) {
    console.error(e);
    telaCheia(el("div", null,
      el("h1", { class: "login-titulo" }, "Não consegui conectar"),
      el("p", null, "O login precisa de internet. Confira a conexão e tente de novo."),
      el("div", { class: "login-acoes" },
        el("button", { type: "button", class: "botao", onclick: function () { location.reload(); } }, "Tentar de novo"),
        el("button", { type: "button", class: "botao botao-secundario", onclick: function () {
          situacao = "erro";
          erroTexto = "Sem conexão: o que você mudar agora fica só neste aparelho.";
          abrirApp();
        } }, "Abrir com os dados deste aparelho"))));
  }

  function abrirApp() {
    const caixa = document.getElementById("login");
    if (caixa) caixa.remove();
    document.body.classList.remove("sem-login");
    atualizarRodape();
    if (!appDesenhada) {
      appDesenhada = true;
      desenharApp();
    } else {
      AG.redesenhar();
    }
  }

  // ---------- Rodapé do menu: quem entrou e se está sincronizado ----------
  function atualizarRodape() {
    const rodape = document.querySelector(".lateral-rodape");
    if (!rodape || !ativa) return;
    AG.limpar(rodape);
    if (!usuario) {
      rodape.appendChild(document.createTextNode(erroTexto || "Sem login."));
      return;
    }
    const textos = {
      ok: "Sincronizado entre os aparelhos.",
      offline: "Sem internet agora: as mudanças vão quando a conexão voltar.",
      erro: erroTexto || "A sincronização deu erro.",
      conectando: "Conectando…",
    };
    rodape.appendChild(el("span", { class: "lateral-usuario" }, "Entrou como ", el("strong", null, usuario.nome)));
    rodape.appendChild(el("span", { class: "lateral-sinc lateral-sinc-" + situacao }, textos[situacao] || ""));
    rodape.appendChild(el("button", { type: "button", class: "botao-icone lateral-sair", onclick: sair }, "Sair"));
  }

  function sair() {
    if (!auth) return;
    fb.auth.signOut(auth).then(function () { location.reload(); });
  }

  // ---------------------------------------------------------------
  // Para o resto do site
  // ---------------------------------------------------------------
  // Para os textos das telas: onde fica salvo o que a pessoa marca
  AG.ondeSalva = function () {
    return ativa ? "na nuvem (aparece em todos os aparelhos da família)" : "neste navegador";
  };

  AG.nuvem = {
    ativa: ativa,
    usuario: function () { return usuario; },
    aprova: function () { return !!(usuario && usuario.aprova); },
    descrever: descrever,
    sair: sair,
    mudancas: function () { return mudancas.slice(); },
    pendentes: function () { return mudancas.filter(function (m) { return m.status === "pendente"; }); },
    aoMudarPedidos: function (fn) { ouvintesMudancas.push(fn); },

    aprovar: function (m) {
      const fs = fb.fs;
      return fs.updateDoc(fs.doc(db, "mudancas", m.id), { status: "aprovada", decididaPor: usuario.id, decididaEm: new Date().toISOString() });
    },
    // Volta ao que estava antes da mudança e marca como recusada
    recusar: function (m) {
      const fs = fb.fs;
      const agora = json(AG.salvo.ler(m.grupo, m.chave, undefined));
      if (agora !== m.depois && !confirm("Isso mudou de novo depois. Recusar volta ao que estava antes da " + m.porNome + " mexer. Continuar?")) return Promise.resolve(false);
      AG.salvo.escrever(m.grupo, m.chave, deJson(m.antes));
      return fs.updateDoc(fs.doc(db, "mudancas", m.id), { status: "recusada", decididaPor: usuario.id, decididaEm: new Date().toISOString() })
        .then(function () { AG.redesenhar(); return true; });
    },

    // Chamado por app.js no lugar de desenhar(): com login, espera entrar
    iniciar: function (fn) {
      desenharApp = fn;
      if (!ativa) { fn(); return; }
      situacao = "conectando";
      mostrarCarregando("Conectando…");
      AG.salvo.aoEscrever(enviar);
      carregarFirebase().then(function () {
        let primeiraVez = true;
        fb.auth.onAuthStateChanged(auth, function (user) {
          if (!user) {
            usuario = null;
            if (!primeiraVez && appDesenhada) { location.reload(); return; }
            primeiraVez = false;
            mostrarLogin();
            return;
          }
          primeiraVez = false;
          const u = usuarioPorEmail(user.email);
          if (!u) {
            fb.auth.signOut(auth);
            mostrarLogin("Esse login (" + user.email + ") não está em config-nuvem.js.");
            return;
          }
          usuario = u;
          mostrarCarregando("Trazendo os dados da nuvem…");
          ouvirMudancas();
          ouvirDados().then(abrirApp);
        });
      }, mostrarErroConexao);
    },
  };
})();
