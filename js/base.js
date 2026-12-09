// =====================================================================
// base.js — ferramentas usadas por todo o site
// (criar elementos, datas, números, salvar no navegador)
// =====================================================================
(function () {
  "use strict";

  const AG = (window.AG = window.AG || {});
  AG.telas = {};

  // ---------- Data de hoje ----------
  // Para testar como o site fica em outro dia, abra index.html?hoje=2027-01-03
  const forcada = location.search.match(/hoje=(\d{4}-\d{2}-\d{2})/);
  AG.HOJE = forcada ? new Date(forcada[1] + "T12:00:00") : new Date();
  AG.HOJE.setHours(12, 0, 0, 0);

  // ---------- Criar elementos sem innerHTML ----------
  // AG.el("a", { class: "link", href: "#/x", onclick: fn }, "texto", outroElemento)
  AG.el = function (tag, attrs) {
    const no = document.createElement(tag);
    const filhos = Array.prototype.slice.call(arguments, 2);
    if (attrs) {
      Object.keys(attrs).forEach(function (chave) {
        const valor = attrs[chave];
        if (valor === null || valor === undefined || valor === false) return;
        if (chave === "class") no.className = valor;
        else if (chave === "text") no.textContent = valor;
        else if (chave === "style" && typeof valor === "object") Object.assign(no.style, valor);
        else if (chave.indexOf("on") === 0 && typeof valor === "function") no.addEventListener(chave.slice(2), valor);
        else if (valor === true) no.setAttribute(chave, "");
        else no.setAttribute(chave, valor);
      });
    }
    AG.anexar(no, filhos);
    return no;
  };

  AG.anexar = function (pai, filhos) {
    (Array.isArray(filhos) ? filhos : [filhos]).forEach(function (f) {
      if (f === null || f === undefined || f === false) return;
      if (Array.isArray(f)) AG.anexar(pai, f);
      else if (f instanceof Node) pai.appendChild(f);
      else pai.appendChild(document.createTextNode(String(f)));
    });
    return pai;
  };

  AG.limpar = function (no) {
    while (no.firstChild) no.removeChild(no.firstChild);
    return no;
  };

  // ---------- Texto ----------
  // Tira acentos, parênteses e palavras comuns para comparar nomes
  // ("University of Rochester" e "Rochester" viram "rochester").
  const PALAVRAS_COMUNS = ["college", "university", "the", "of", "and", "at"];
  AG.chaveNome = function (nome) {
    return String(nome || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/\(.*?\)/g, " ")
      .replace(/&/g, " ")
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter(function (p) { return p && PALAVRAS_COMUNS.indexOf(p) === -1; })
      .join(" ");
  };

  AG.semAcento = function (texto) {
    return String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  };

  // Transforma URLs e domínios (ex.: soka.edu) em links clicáveis.
  AG.comLinks = function (texto) {
    const frag = document.createDocumentFragment();
    const re = /(https?:\/\/[^\s,;)]+|\b[a-z0-9.-]+\.(?:edu|org|com|gov)(?:\/[^\s,;)]*)?)/gi;
    let ultimo = 0;
    let m;
    const s = String(texto);
    while ((m = re.exec(s)) !== null) {
      if (m.index > ultimo) frag.appendChild(document.createTextNode(s.slice(ultimo, m.index)));
      const url = /^https?:/i.test(m[0]) ? m[0] : "https://" + m[0];
      frag.appendChild(AG.el("a", { href: url, target: "_blank", rel: "noopener" }, m[0]));
      ultimo = m.index + m[0].length;
    }
    if (ultimo < s.length) frag.appendChild(document.createTextNode(s.slice(ultimo)));
    return frag;
  };

  // ---------- Números ----------
  AG.formatarValor = function (v) {
    if (typeof v === "number") {
      if (Number.isInteger(v)) return v.toLocaleString("pt-BR");
      return v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    }
    return v === null || v === undefined ? "" : String(v);
  };
  AG.dolares = function (v) {
    return "US$ " + Math.round(v).toLocaleString("pt-BR");
  };

  // ---------- Datas ----------
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const DIAS_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  AG.data = {
    ler: function (iso) {
      return new Date(iso + "T12:00:00");
    },
    diasAte: function (iso) {
      const alvo = AG.data.ler(iso);
      return Math.round((alvo - AG.HOJE) / 86400000);
    },
    curta: function (iso) {
      const d = AG.data.ler(iso);
      return String(d.getDate()).padStart(2, "0") + " " + MESES[d.getMonth()];
    },
    longa: function (iso) {
      const d = AG.data.ler(iso);
      return d.getDate() + " de " + MESES_LONGOS[d.getMonth()] + " de " + d.getFullYear();
    },
    semana: function (iso) {
      return DIAS_SEMANA[AG.data.ler(iso).getDay()];
    },
    mesAno: function (iso) {
      const d = AG.data.ler(iso);
      return MESES_LONGOS[d.getMonth()] + " de " + d.getFullYear();
    },
    hojeLonga: function () {
      const d = AG.HOJE;
      return DIAS_SEMANA[d.getDay()] + ", " + d.getDate() + " de " + MESES_LONGOS[d.getMonth()] + " de " + d.getFullYear();
    },
    // "faltam 5 dias", "é hoje", "passou há 2 dias"
    faltam: function (iso) {
      const n = AG.data.diasAte(iso);
      if (n === 0) return "é hoje";
      if (n === 1) return "amanhã";
      if (n > 1) return "faltam " + n + " dias";
      if (n === -1) return "foi ontem";
      return "passou há " + -n + " dias";
    },
    // nível de urgência para cor: "passou", "urgente" (≤7), "perto" (≤21), "longe"
    urgencia: function (iso) {
      const n = AG.data.diasAte(iso);
      if (n < 0) return "passou";
      if (n <= 7) return "urgente";
      if (n <= 21) return "perto";
      return "longe";
    },
  };

  // ---------- Salvar no navegador (localStorage) ----------
  // Tudo que você marca no site (status, caixinhas, anotações) fica aqui.
  // Com o login ligado (config-nuvem.js), nuvem.js copia cada mudança para
  // a nuvem e traz as mudanças do outro aparelho com AG.salvo.aplicarRemoto.
  const CHAVE = "ajudante-do-gustavo:v1";
  let memoria = {};
  // Cópia do que foi gravado por último: serve para saber o valor de antes
  // mesmo quando a tela mexeu no objeto antes de chamar escrever().
  let copia = {};
  const ouvintes = [];
  const aoEscreverFns = [];

  function clonar(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }
  function carregar() {
    try {
      const bruto = window.localStorage.getItem(CHAVE);
      memoria = bruto ? JSON.parse(bruto) : {};
    } catch (e) {
      memoria = {};
    }
    copia = clonar(memoria);
  }
  function gravar() {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(memoria));
      return true;
    } catch (e) {
      return false;
    }
  }
  carregar();

  function vazio(v) {
    return v === undefined || v === null || v === "";
  }
  function valorDe(dados, grupo, chave) {
    return dados[grupo] && chave in dados[grupo] ? dados[grupo][chave] : undefined;
  }
  function colocar(dados, grupo, chave, valor) {
    if (vazio(valor)) {
      if (dados[grupo]) {
        delete dados[grupo][chave];
        if (!Object.keys(dados[grupo]).length) delete dados[grupo];
      }
    } else {
      dados[grupo] = dados[grupo] || {};
      dados[grupo][chave] = valor;
    }
  }
  function avisar(grupo, chave, antes, depois, origem) {
    if (JSON.stringify(antes) === JSON.stringify(depois)) return;
    if (origem === "local") aoEscreverFns.forEach(function (fn) { fn(grupo, chave, antes, depois); });
    ouvintes.forEach(function (fn) { fn(grupo, chave, origem); });
  }
  // Todas as chaves que mudam de "de" para "para"
  function diferencas(de, para) {
    const lista = [];
    const grupos = {};
    Object.keys(de).concat(Object.keys(para)).forEach(function (g) { grupos[g] = true; });
    Object.keys(grupos).forEach(function (g) {
      const chaves = {};
      Object.keys(de[g] || {}).concat(Object.keys(para[g] || {})).forEach(function (c) { chaves[c] = true; });
      Object.keys(chaves).forEach(function (c) {
        const a = valorDe(de, g, c);
        const b = valorDe(para, g, c);
        if (JSON.stringify(a) !== JSON.stringify(b)) lista.push({ grupo: g, chave: c, antes: a, depois: b });
      });
    });
    return lista;
  }
  // Troca tudo de uma vez e avisa chave por chave
  function trocarTudo(novos, origem) {
    const mudancas = diferencas(copia, novos);
    memoria = clonar(novos);
    copia = clonar(novos);
    gravar();
    mudancas.forEach(function (m) { avisar(m.grupo, m.chave, m.antes, clonar(m.depois), origem); });
    return mudancas;
  }

  AG.salvo = {
    ler: function (grupo, chave, padrao) {
      const g = memoria[grupo];
      if (!g || !(chave in g)) return padrao;
      return g[chave];
    },
    escrever: function (grupo, chave, valor) {
      const antes = valorDe(copia, grupo, chave);
      colocar(memoria, grupo, chave, valor);
      const depois = clonar(valorDe(memoria, grupo, chave));
      colocar(copia, grupo, chave, clonar(depois));
      const ok = gravar();
      avisar(grupo, chave, antes, depois, "local");
      return ok;
    },
    grupo: function (grupo) {
      return memoria[grupo] || {};
    },
    exportar: function () {
      return JSON.stringify({ app: "ajudante-do-gustavo", versao: 1, salvoEm: new Date().toISOString(), dados: memoria }, null, 2);
    },
    importar: function (texto) {
      const pacote = JSON.parse(texto);
      if (!pacote || pacote.app !== "ajudante-do-gustavo" || typeof pacote.dados !== "object") {
        throw new Error("Esse arquivo não é um backup do Ajudante do Gustavo.");
      }
      trocarTudo(pacote.dados, "local");
    },
    apagarTudo: function () {
      trocarTudo({}, "local");
    },
    // Mudança que veio do outro aparelho (não volta para a nuvem)
    aplicarRemoto: function (grupo, chave, valor) {
      const antes = valorDe(copia, grupo, chave);
      colocar(memoria, grupo, chave, clonar(valor));
      colocar(copia, grupo, chave, clonar(valor));
      gravar();
      avisar(grupo, chave, antes, clonar(valor), "remoto");
    },
    // Troca os dados pelos da nuvem; mantém os grupos que só valem neste aparelho
    substituirPorRemoto: function (dados, gruposLocais) {
      const novos = clonar(dados);
      (gruposLocais || []).forEach(function (g) { if (memoria[g]) novos[g] = clonar(memoria[g]); else delete novos[g]; });
      return trocarTudo(novos, "remoto");
    },
    // Uma cópia de tudo (para comparar ou mandar para a nuvem)
    tudo: function () {
      return clonar(memoria);
    },
    // aoMudar(fn): fn(grupo, chave, origem) depois de qualquer mudança
    aoMudar: function (fn) {
      ouvintes.push(fn);
    },
    // aoEscrever(fn): fn(grupo, chave, antes, depois) só para mudanças feitas aqui
    aoEscrever: function (fn) {
      aoEscreverFns.push(fn);
    },
    // Grava o que mudou daqui para frente; desfazer() volta só essas chaves
    gravador: function () {
      const mudancas = [];
      function anotar(grupo, chave, antes) {
        if (!mudancas.some(function (m) { return m.grupo === grupo && m.chave === chave; })) mudancas.push({ grupo: grupo, chave: chave, antes: clonar(antes) });
      }
      function parar() {
        const i = aoEscreverFns.indexOf(anotar);
        if (i !== -1) aoEscreverFns.splice(i, 1);
        return mudancas.length;
      }
      aoEscreverFns.push(anotar);
      return {
        parar: parar,
        desfazer: function () {
          parar();
          mudancas.slice().reverse().forEach(function (m) { AG.salvo.escrever(m.grupo, m.chave, m.antes); });
        },
      };
    },
  };

  // Espera o usuário parar de digitar antes de salvar
  AG.depois = function (fn, ms) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, ms || 400);
    };
  };

  AG.baixarArquivo = function (nome, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo || "application/json" });
    const url = URL.createObjectURL(blob);
    const a = AG.el("a", { href: url, download: nome });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 0);
  };

  // Pequeno aviso no canto da tela ("Salvo")
  AG.aviso = function (texto) {
    let caixa = document.getElementById("aviso");
    if (!caixa) return;
    caixa.textContent = texto;
    caixa.classList.add("visivel");
    clearTimeout(AG.aviso._t);
    AG.aviso._t = setTimeout(function () { caixa.classList.remove("visivel"); }, 2200);
  };
})();
