// =====================================================================
// Tela: Aprovações (Gustavo) / Minhas mudanças (Ana Paula)
// Só aparece com o login ligado (config-nuvem.js).
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function quando(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const min = Math.round((Date.now() - d.getTime()) / 60000);
    if (min < 1) return "agora";
    if (min < 60) return "há " + min + " min";
    if (min < 60 * 24 && d.toDateString() === new Date().toDateString()) return "hoje às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  const ROTULO_STATUS = { pendente: "Esperando", aprovada: "Aprovada", recusada: "Recusada" };

  function cartao(m, comBotoes, aoMudar) {
    const botoes = comBotoes ? el("div", { class: "aprov-botoes" },
      el("button", { type: "button", class: "botao", onclick: function (e) {
        e.target.disabled = true;
        AG.nuvem.aprovar(m).then(function () { AG.aviso("Aprovada."); }, function (err) { e.target.disabled = false; AG.aviso("Não deu: " + err.message); });
      } }, "Aprovar"),
      el("button", { type: "button", class: "botao botao-perigo", onclick: function (e) {
        e.target.disabled = true;
        AG.nuvem.recusar(m).then(function (ok) { e.target.disabled = false; if (ok) AG.aviso("Recusada: voltou ao que era."); aoMudar(); },
          function (err) { e.target.disabled = false; AG.aviso("Não deu: " + err.message); });
      } }, "Recusar")) : null;
    return el("li", { class: "aprov-item aprov-" + m.status },
      el("p", { class: "aprov-texto" }, el("strong", null, m.porNome), " " + m.descricao),
      el("p", { class: "aprov-meta" },
        quando(m.quando),
        m.status !== "pendente" ? " · " + ROTULO_STATUS[m.status] : "",
        m.rota ? [" · ", el("a", { href: "#/" + m.rota }, "Ver no site")] : null),
      botoes);
  }

  function blocoNotificacoes() {
    if (!window.Notification) return null;
    if (Notification.permission === "granted") {
      return el("p", { class: "bloco-desc" }, "Avisos do navegador ligados: com o site aberto (mesmo em outra aba), chega um aviso quando a Ana Paula mudar algo.");
    }
    if (Notification.permission === "denied") {
      return el("p", { class: "bloco-desc" }, "O navegador está bloqueando os avisos deste site. Para ligar, clique no cadeado ao lado do endereço.");
    }
    return el("div", { class: "filtros" },
      el("button", { type: "button", class: "botao botao-secundario", onclick: function () {
        Notification.requestPermission().then(function () { AG.redesenhar(); });
      } }, "Ligar avisos do navegador"),
      el("span", { class: "bloco-desc" }, "Com o site aberto, mesmo em outra aba, chega um aviso quando a Ana Paula mudar algo."));
  }

  AG.telas.aprovacoes = function (alvo) {
    if (!AG.nuvem.ativa || !AG.nuvem.usuario()) {
      alvo.appendChild(AG.cabecalhoPagina("Aprovações", "Esta tela funciona com o login ligado. Veja “Login e sincronização” no README."));
      return;
    }
    const eu = AG.nuvem.usuario();
    const todas = AG.nuvem.mudancas();
    function redesenhar() { AG.redesenhar(); }

    if (eu.aprova) {
      const pendentes = todas.filter(function (m) { return m.status === "pendente"; });
      alvo.appendChild(AG.cabecalhoPagina("Aprovações",
        "Tudo o que a outra pessoa muda no site aparece aqui. A mudança já vale no site: Aprovar mantém, Recusar volta ao que era antes."));
      const topo = el("div", { class: "filtros" });
      if (pendentes.length > 1) {
        topo.appendChild(el("button", { type: "button", class: "botao", onclick: function (e) {
          e.target.disabled = true;
          Promise.all(pendentes.map(AG.nuvem.aprovar)).then(function () { AG.aviso("Tudo aprovado."); }, function (err) { AG.aviso("Não deu: " + err.message); });
        } }, "Aprovar tudo (" + pendentes.length + ")"));
      }
      alvo.appendChild(AG.secao("Esperando você", [
        topo,
        pendentes.length
          ? el("ul", { class: "aprov-lista" }, pendentes.map(function (m) { return cartao(m, true, redesenhar); }))
          : el("p", { class: "vazio" }, "Nada esperando você."),
      ]));
      alvo.appendChild(AG.secao("Avisos", blocoNotificacoes()));
      const decididas = todas.filter(function (m) { return m.status !== "pendente"; }).slice(0, 40);
      if (decididas.length) {
        alvo.appendChild(AG.secao("Já decididas", el("ul", { class: "aprov-lista" }, decididas.map(function (m) { return cartao(m, false); }))));
      }
      return;
    }

    const minhas = todas.filter(function (m) { return m.por === eu.id; });
    alvo.appendChild(AG.cabecalhoPagina("Minhas mudanças",
      "O que você muda no site já vale na hora e manda um aviso para o Gustavo. Ele aprova ou recusa (se recusar, volta ao que era)."));
    const pend = minhas.filter(function (m) { return m.status === "pendente"; });
    alvo.appendChild(AG.secao("Esperando o Gustavo", pend.length
      ? el("ul", { class: "aprov-lista" }, pend.map(function (m) { return cartao(m, false); }))
      : el("p", { class: "vazio" }, "Nada esperando.")));
    const dec = minhas.filter(function (m) { return m.status !== "pendente"; }).slice(0, 40);
    if (dec.length) alvo.appendChild(AG.secao("O Gustavo já viu", el("ul", { class: "aprov-lista" }, dec.map(function (m) { return cartao(m, false); }))));
  };
})();
