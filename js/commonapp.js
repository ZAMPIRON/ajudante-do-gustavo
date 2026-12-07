// =====================================================================
// commonapp.js — sua lista do Common App dentro do site
// ---------------------------------------------------------------------
// O Common App não tem uma conexão oficial para outros sites lerem a sua
// conta. Então o caminho é: você copia a página "My Colleges" (Ctrl+A,
// Ctrl+C), cola aqui, e o site reconhece as faculdades e o plano de cada
// uma (Early Decision, Regular Decision...). Depois ele confere com o
// seu plano e avisa o que precisa mudar.
// A lista fica salva no navegador, no grupo "commonapp".
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;

  AG.PLANOS = ["Regular Decision", "Early Decision I", "Early Decision II", "Early Action", "Restrictive Early Action", "Rolling", "Não sei"];
  const LIMITE = 20;

  // Plano que o seu planejamento prevê (u.plano vem de dados.js e pode ser ajustado)
  function planoPrevisto(u) {
    return u.plano || "";
  }

  function planoNoTexto(texto) {
    const t = AG.semAcento(texto);
    if (/early decision (ii|2)\b|\bed ?(ii|2)\b/.test(t)) return "Early Decision II";
    if (/early decision( i| 1)?\b|\bed ?(i|1)?\b/.test(t)) return "Early Decision I";
    if (/restrictive early action|\brea\b/.test(t)) return "Restrictive Early Action";
    if (/early action|\bea\b/.test(t)) return "Early Action";
    if (/regular decision|\brd\b/.test(t)) return "Regular Decision";
    if (/rolling/.test(t)) return "Rolling";
    return "";
  }

  function situacaoNoTexto(texto) {
    const t = AG.semAcento(texto);
    if (/submitted|enviad/.test(t)) return "enviada";
    if (/in progress|em andamento/.test(t)) return "em andamento";
    if (/not started/.test(t)) return "não começada";
    return "";
  }

  function ler() {
    return AG.salvo.ler("commonapp", "lista", null);
  }
  function gravar(dados) {
    if (dados) dados.atualizadoEm = new Date().toISOString();
    AG.salvo.escrever("commonapp", "lista", dados);
  }

  // Lê o texto colado da página do Common App
  function interpretar(textoColado) {
    const linhas = String(textoColado || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    // Chaves das faculdades, as mais longas primeiro ("washington lee" antes de "washington")
    const chaves = AG.modelo.universidades.map(function (u) {
      return { u: u, chave: AG.chaveNome(u.nomeCompleto || u.nome) };
    }).filter(function (x) { return x.chave.length >= 4; })
      .sort(function (a, b) { return b.chave.length - a.chave.length; });

    const achados = []; // { u, linha }
    linhas.forEach(function (linha, i) {
      const norm = " " + AG.chaveNome(linha) + " ";
      for (let k = 0; k < chaves.length; k++) {
        if (norm.indexOf(" " + chaves[k].chave + " ") !== -1) {
          if (!achados.some(function (a) { return a.u === chaves[k].u; })) achados.push({ u: chaves[k].u, linha: i });
          break;
        }
      }
    });
    achados.sort(function (a, b) { return a.linha - b.linha; });

    const itens = achados.map(function (a, n) {
      const fim = n + 1 < achados.length ? achados[n + 1].linha : Math.min(linhas.length, a.linha + 12);
      const trecho = linhas.slice(a.linha, fim).join(" \n ");
      return { id: a.u.id, plano: planoNoTexto(trecho) || "Não sei", situacao: situacaoNoTexto(trecho) };
    });

    // Linhas que parecem nome de faculdade mas não estão na sua lista
    const usadas = {};
    achados.forEach(function (a) { usadas[a.linha] = true; });
    const naoReconhecidas = [];
    linhas.forEach(function (linha, i) {
      if (usadas[i] || linha.length > 70) return;
      if (/\b(college|university|institute|universidade)\b/i.test(linha) && !/common app|my colleges|college search/i.test(linha)) {
        if (naoReconhecidas.indexOf(linha) === -1) naoReconhecidas.push(linha);
      }
    });
    return { itens: itens, naoReconhecidas: naoReconhecidas.slice(0, 15) };
  }

  // Confere a lista com o seu plano. Devolve avisos:
  // { nivel: "alerta" | "atencao" | "ok" | "info", texto, uniId }
  function conferir() {
    const dados = ler();
    if (!dados) return [];
    const avisos = [];
    const naLista = {};
    dados.itens.forEach(function (it) { naLista[it.id] = it; });
    const us = AG.modelo.universidades;

    if (dados.itens.length > LIMITE) {
      avisos.push({ nivel: "alerta", texto: "Sua lista tem " + dados.itens.length + " faculdades. O Common App só deixa " + LIMITE + " por temporada. Tire " + (dados.itens.length - LIMITE) + "." });
    }

    const eds = dados.itens.filter(function (it) { return /^Early Decision/.test(it.plano); });
    if (eds.length > 1) {
      avisos.push({ nivel: "alerta", texto: "Você está em Early Decision em " + eds.length + " faculdades (" +
        eds.map(function (it) { const u = AG.modelo.porId[it.id]; return u ? u.curto : it.id; }).join(", ") +
        "). ED é um compromisso: você só pode ter um ativo por vez. Deixe só o seu ED e passe as outras para Regular Decision." });
    }

    us.forEach(function (u) {
      const it = naLista[u.id];
      const status = AG.statusDe(u);
      const classe = AG.classeStatus(status);
      if (!it) {
        if (u.grupo === "common" && classe !== "st-desisti") {
          avisos.push({ nivel: "atencao", uniId: u.id, texto: u.nome + " está nas suas 20, mas não aparece no Common App. Adicione em My Colleges → College Search." });
        }
        return;
      }
      if (u.grupo !== "common") {
        avisos.push({ nivel: "atencao", uniId: u.id, texto: u.nome + " está no Common App, mas no seu plano é reserva. Mude o plano dela para “nas 20” ou troque por uma das 20." });
      }
      if (classe === "st-desisti") {
        avisos.push({ nivel: "atencao", uniId: u.id, texto: "Você marcou que desistiu da " + u.nome + ", mas ela continua no Common App. Remova para liberar uma vaga." });
      }
      const previsto = planoPrevisto(u);
      if (previsto && it.plano !== "Não sei" && previsto !== it.plano) {
        avisos.push({ nivel: "alerta", uniId: u.id, texto: u.nome + ": no Common App está " + it.plano + ", mas o seu plano é " + previsto + ". Troque na aba da faculdade, em Questions → General." });
      }
      if (/trocar/i.test(u.anotacao || "") && !(previsto && previsto === it.plano)) {
        avisos.push({ nivel: "atencao", uniId: u.id, texto: u.nome + ": você anotou “" + u.anotacao + "”. Confira se já fez." });
      }
      const prox = AG.proximoPrazo(u);
      if (prox && prox.tipo === "aplicacao" && classe !== "st-enviada" && classe !== "st-completa" && it.situacao !== "enviada") {
        const dias = AG.data.diasAte(prox.data);
        if (dias <= 7) avisos.push({ nivel: "alerta", uniId: u.id, texto: u.nome + ": o prazo é " + AG.data.curta(prox.data) + " (" + AG.data.faltam(prox.data) + ") e a aplicação ainda não foi enviada." });
      }
    });

    (dados.naoReconhecidas || []).filter(function (nome) {
      // Some do aviso quando a faculdade foi adicionada ao site depois
      const chave = AG.chaveNome(nome);
      return !us.some(function (u) { return AG.chaveNome(u.nomeCompleto || u.nome) === chave; });
    }).forEach(function (nome) {
      avisos.push({ nivel: "info", texto: "Não reconheci “" + nome + "”. Se for uma faculdade, adicione-a ao site (peça ao Claude: “adicione a " + nome + "”)." });
    });

    if (!avisos.some(function (a) { return a.nivel === "alerta" || a.nivel === "atencao"; })) {
      avisos.unshift({ nivel: "ok", texto: "Sua lista do Common App bate com o seu plano." });
    }
    const ordem = { alerta: 0, atencao: 1, info: 2, ok: 3 };
    avisos.sort(function (a, b) { return ordem[a.nivel] - ordem[b.nivel]; });
    return avisos;
  }

  AG.commonApp = {
    LIMITE: LIMITE,
    ler: ler,
    gravar: gravar,
    interpretar: interpretar,
    conferir: conferir,
    planoPrevisto: planoPrevisto,
    // Junta o que foi lido com a lista salva (substitui a lista toda)
    importarTexto: function (texto) {
      const r = interpretar(texto);
      gravar({ fonte: "colado", itens: r.itens, naoReconhecidas: r.naoReconhecidas });
      return r;
    },
    definirItem: function (id, plano, situacao) {
      const dados = ler() || { fonte: "manual", itens: [], naoReconhecidas: [] };
      const it = dados.itens.filter(function (x) { return x.id === id; })[0];
      if (it) {
        if (plano) it.plano = plano;
        if (situacao !== undefined) it.situacao = situacao;
      } else {
        dados.itens.push({ id: id, plano: plano || "Não sei", situacao: situacao || "" });
      }
      gravar(dados);
    },
    removerItem: function (id) {
      const dados = ler();
      if (!dados) return;
      dados.itens = dados.itens.filter(function (x) { return x.id !== id; });
      gravar(dados);
    },
    esquecerNaoReconhecida: function (nome) {
      const dados = ler();
      if (!dados) return;
      dados.naoReconhecidas = (dados.naoReconhecidas || []).filter(function (n) { return n !== nome; });
      gravar(dados);
    },
    apagar: function () {
      AG.salvo.escrever("commonapp", "lista", null);
    },
  };
})();
