// =====================================================================
// app.js — menu lateral e troca de telas (rotas com #)
// Para criar uma tela nova:
//   1. crie js/telas/minha-tela.js com AG.telas.minhaTela = function (alvo, params) {...}
//   2. coloque o <script> dela no index.html
//   3. adicione um item em MENU abaixo
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  const MENU = [
    { grupo: "Hoje", itens: [
      { rota: "painel", texto: "Painel" },
      { rota: "prazos", texto: "Prazos", contador: contarPrazosProximos },
      { rota: "tarefas", texto: textoTarefas, contador: contarTarefas },
      { rota: "aprovacoes", texto: textoAprovacoes, contador: contarAprovacoes, mostrar: comLogin },
    ] },
    { grupo: "Candidatura", itens: [
      { rota: "universidades", texto: "Universidades" },
      { rota: "mapa", texto: "Mapa" },
      { rota: "inscricoes", texto: "Minhas inscrições" },
      { rota: "commonapp", texto: "Meu Common App", contador: contarAlertasCommonApp },
      { rota: "documentos", texto: "Documentos" },
      { rota: "perfil", texto: "Perfil" },
    ] },
    { grupo: "Planos e dinheiro", itens: [
      { rota: "dinheiro", texto: "Dinheiro e dólar" },
      { rota: "community", texto: "Plano C: community colleges" },
      { rota: "transferencia", texto: "Transferência" },
    ] },
    { grupo: "Arquivo", itens: [
      { rota: "anotacoes", texto: "Anotações e backup" },
      { rota: "planilhas", texto: "Planilhas originais" },
      { rota: "fontes", texto: "Fontes" },
    ] },
  ];

  // Qual item do menu acende em cada rota
  const ROTA_DO_MENU = { universidade: "universidades" };

  const TITULOS = {
    painel: "Painel", prazos: "Prazos", universidades: "Universidades", universidade: "Universidade",
    inscricoes: "Minhas inscrições", commonapp: "Meu Common App", documentos: "Documentos", perfil: "Perfil", dinheiro: "Dinheiro e dólar",
    community: "Community colleges", transferencia: "Transferência", anotacoes: "Anotações",
    planilhas: "Planilhas originais", fontes: "Fontes", aprovacoes: "Aprovações", tarefas: "Tarefas pedidas", mapa: "Mapa",
  };

  function contarPrazosProximos() {
    return AG.modelo.eventos.filter(function (ev) {
      const d = AG.data.diasAte(ev.data);
      return d >= 0 && d <= 14 && ev.tipo !== "resultado" && !AG.eventoFeito(ev);
    }).length;
  }

  // Só com o login ligado (config-nuvem.js)
  function comLogin() {
    return AG.nuvem && AG.nuvem.ativa && AG.nuvem.usuario();
  }
  function textoAprovacoes() {
    return AG.nuvem.aprova() ? "Aprovações" : "Minhas mudanças";
  }
  function contarAprovacoes() {
    const p = AG.nuvem.pendentes();
    return AG.nuvem.aprova() ? p.length : 0;
  }

  function textoTarefas() {
    return comLogin() && !AG.nuvem.aprova() ? "Tarefas para o Gustavo" : "Tarefas pedidas";
  }
  function contarTarefas() {
    return AG.tarefasPedidas.pendentes().length;
  }

  function contarAlertasCommonApp() {
    return AG.commonApp ? AG.commonApp.conferir().filter(function (c) { return c.nivel === "alerta"; }).length : 0;
  }

  function lerRota() {
    const partes = (location.hash || "#/painel").replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    return { nome: partes[0] || "painel", params: partes.slice(1) };
  }

  let telaDoMenu = "painel";
  function desenharMenu(rotaAtual) {
    telaDoMenu = rotaAtual;
    const nav = document.getElementById("menu-lista");
    AG.limpar(nav);
    const ativa = ROTA_DO_MENU[rotaAtual] || rotaAtual;
    MENU.forEach(function (g) {
      nav.appendChild(el("div", { class: "menu-grupo" },
        el("p", { class: "menu-grupo-nome" }, g.grupo),
        el("ul", null, g.itens.filter(function (item) { return !item.mostrar || item.mostrar(); }).map(function (item) {
          const n = item.contador ? item.contador() : 0;
          const texto = typeof item.texto === "function" ? item.texto() : item.texto;
          return el("li", null, el("a", {
            href: "#/" + item.rota,
            class: "menu-link" + (item.rota === ativa ? " ativo" : ""),
            "aria-current": item.rota === ativa ? "page" : null,
          }, el("span", null, texto), n ? el("span", { class: "menu-contador", "aria-label": n + (item.rota === "prazos" ? " prazos nos próximos 14 dias" : item.rota === "aprovacoes" ? " esperando aprovação" : item.rota === "tarefas" ? " tarefas abertas" : " alertas") }, String(n)) : null));
        }))
      ));
    });
  }

  // opcoes.manterPosicao: redesenha sem voltar ao topo (usado quando o Claude muda algo)
  function desenhar(opcoes) {
    opcoes = opcoes && opcoes.manterPosicao ? opcoes : {};
    const rolagem = window.scrollY;
    AG.remontarModelo();
    const rota = lerRota();
    const tela = AG.telas[rota.nome] ? rota.nome : "painel";
    const conteudo = document.getElementById("conteudo");
    AG.limpar(conteudo);
    desenharMenu(tela);
    try {
      AG.telas[tela](conteudo, rota.params);
    } catch (erro) {
      console.error(erro);
      conteudo.appendChild(el("div", { class: "erro" },
        el("h1", { class: "pagina-titulo" }, "Algo deu errado nesta tela"),
        el("p", null, "Abra o console do navegador (F12) para ver o erro: " + erro.message)));
    }
    const u = tela === "universidade" ? AG.modelo.porId[rota.params[0]] : null;
    document.title = (u ? u.nome : TITULOS[tela] || "Ajudante") + " | Ajudante do Gustavo";
    if (opcoes.manterPosicao) {
      window.scrollTo(0, rolagem);
      return;
    }
    document.body.classList.remove("menu-aberto");
    const botaoMenu = document.getElementById("botao-menu");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.textContent = "Menu";
    window.scrollTo(0, 0);
    const h1 = conteudo.querySelector("h1, h2");
    if (h1 && AG._jaNavegou) {
      h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
    AG._jaNavegou = true;
  }

  AG.irPara = function (hash) {
    if (hash && hash !== location.hash) location.hash = hash;
    else desenhar();
  };

  // Atualiza só os contadores do menu (ex.: alertas do Common App)
  AG.atualizarMenu = function () {
    desenharMenu(telaDoMenu);
  };

  // Redesenha a tela atual no mesmo lugar da rolagem
  AG.redesenhar = function () {
    desenhar({ manterPosicao: true });
  };

  AG.rotaAtual = function () {
    return (location.hash || "#/painel").replace(/^#\/?/, "") || "painel";
  };

  window.addEventListener("hashchange", desenhar);
  window.addEventListener("DOMContentLoaded", function () {
    const botao = document.getElementById("botao-menu");
    botao.addEventListener("click", function () {
      const aberto = document.body.classList.toggle("menu-aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
      botao.textContent = aberto ? "Fechar" : "Menu";
    });
    // Fecha o menu do celular com Esc
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-aberto")) {
        document.body.classList.remove("menu-aberto");
        botao.setAttribute("aria-expanded", "false");
        botao.textContent = "Menu";
        botao.focus();
      }
    });
    if (!window.PLANILHA || !window.CURADORIA) {
      document.getElementById("conteudo").appendChild(el("p", { class: "erro" },
        "Não encontrei os arquivos de dados (pasta dados/). Confira se a pasta está ao lado do index.html."));
      return;
    }
    // Com o login ligado, espera a pessoa entrar e os dados chegarem
    AG.nuvem.iniciar(desenhar);
  });
})();
