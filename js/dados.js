// =====================================================================
// dados.js — junta a planilha (dados/planilha.js), a curadoria
// (dados/curadoria.js) e o que você salvou no navegador num modelo só.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const P = window.PLANILHA || { abas: {}, ordem: [] };
  const C = window.CURADORIA || { universidades: [], eventosGerais: [] };

  // ---------- Achar tabelas dentro de uma aba ----------
  function preenchidas(linha) {
    return linha.filter(function (v) { return v !== "" && v !== null && v !== undefined; }).length;
  }

  // Procura a linha de cabeçalho que passa no "teste" e devolve a tabela
  // até a próxima linha vazia (ou até uma linha de nota solta).
  AG.acharTabela = function (nomeAba, teste) {
    const linhas = P.abas[nomeAba] || [];
    for (let i = 0; i < linhas.length; i++) {
      if (!teste(linhas[i])) continue;
      const cabecalho = linhas[i].map(function (v) { return String(v); });
      const corpo = [];
      let j = i + 1;
      for (; j < linhas.length; j++) {
        const n = preenchidas(linhas[j]);
        if (n === 0) break;
        if (n === 1 && cabecalho.length > 3 && String(linhas[j][0]).trim().charAt(0) === "•") break;
        corpo.push(linhas[j]);
      }
      return { aba: nomeAba, cabecalho: cabecalho, linhas: corpo, inicio: i, fim: j };
    }
    return null;
  };

  // Linhas de texto solto (notas) depois de uma tabela
  AG.notasDaAba = function (nomeAba, aPartirDe) {
    const linhas = P.abas[nomeAba] || [];
    const notas = [];
    for (let i = aPartirDe || 0; i < linhas.length; i++) {
      if (preenchidas(linhas[i]) === 1 && typeof linhas[i][0] === "string" && linhas[i][0].length > 20) {
        notas.push(linhas[i][0]);
      }
    }
    return notas;
  };

  // Valor de uma coluna pelo começo do nome do cabeçalho
  AG.campo = function (tabela, linha, comecoDoCabecalho) {
    if (!tabela || !linha) return "";
    const alvo = AG.semAcento(comecoDoCabecalho);
    for (let i = 0; i < tabela.cabecalho.length; i++) {
      if (AG.semAcento(tabela.cabecalho[i]).indexOf(alvo) === 0) {
        const v = linha[i];
        return v === undefined || v === null ? "" : v;
      }
    }
    return "";
  };

  function indicePorNome(tabela, colunaNome) {
    const mapa = {};
    if (!tabela) return mapa;
    tabela.linhas.forEach(function (linha) {
      const chave = AG.chaveNome(linha[colunaNome]);
      if (chave) mapa[chave] = linha;
    });
    return mapa;
  }

  // ---------- As tabelas de universidades da planilha ----------
  const cabUniversidade = function (l) { return l[0] === "#" && l[1] === "Universidade"; };
  const ABAS_UNI = [
    { nome: "0. As 20 do Common App", titulo: "Ranking e chances", teste: cabUniversidade, col: 1 },
    { nome: "1. Prioridade", titulo: "Prioridade, prazos e bolsa", teste: cabUniversidade, col: 1 },
    { nome: "2. Ficha completa", titulo: "Ficha completa", teste: cabUniversidade, col: 1 },
    { nome: "3. Early Decision", titulo: "Análise de Early Decision", teste: function (l) { return l[2] === "Universidade"; }, col: 2 },
    { nome: "4. Clima e cidade", titulo: "Clima, cidade e viagem", teste: cabUniversidade, col: 1 },
    { nome: "6. Perfil de quem entra", titulo: "Perfil de quem entra", teste: cabUniversidade, col: 1 },
    { nome: "Minhas inscrições", titulo: "Minhas inscrições", teste: function (l) { return l[0] === "Faculdade"; }, col: 0 },
  ];
  ABAS_UNI.forEach(function (a) {
    a.tabela = AG.acharTabela(a.nome, a.teste);
    a.indice = indicePorNome(a.tabela, a.col);
  });
  function aba(nome) {
    return ABAS_UNI.filter(function (a) { return a.nome === nome; })[0];
  }

  AG.STATUS = ["Não comecei", "Em andamento", "Pronta no Common App – falta enviar", "Enviada – falta algo", "Completa ✔", "Decidindo", "Desisti"];
  AG.classeStatus = function (status) {
    const s = AG.semAcento(status);
    if (s.indexOf("pronta") === 0) return "st-pronta";
    if (s.indexOf("completa") === 0) return "st-completa";
    if (s.indexOf("enviada") === 0) return "st-enviada";
    if (s.indexOf("em andamento") === 0) return "st-andamento";
    if (s.indexOf("decidindo") === 0) return "st-decidindo";
    if (s.indexOf("desisti") === 0) return "st-desisti";
    return "st-nao";
  };

  // Sua nota de Duolingo: o que você salvou no site vale mais que a curadoria
  AG.seuDuolingo = function () {
    const salvo = Number(AG.salvo.ler("perfil", "duolingo", ""));
    return salvo > 0 ? salvo : C.seuDuolingo || 105;
  };

  // Situação do seu inglês nessa faculdade
  AG.situacaoIngles = function (u) {
    const ing = u.ingles;
    const nota = AG.seuDuolingo();
    if (!ing) return { codigo: "confirmar", texto: "Confirmar no site" };
    if (ing.regra === "opcional") return { codigo: "opcional", texto: "Opcional aqui" };
    if (ing.regra === "incentivado") {
      return { codigo: "opcional", texto: "Incentivado, não obrigatório" + (ing.det ? " (" + ing.comoLer + ": " + ing.det + ")" : "") };
    }
    if (ing.det) {
      if (nota >= ing.det) return { codigo: "ok", texto: "Seu " + nota + " alcança " + ing.det };
      return { codigo: "abaixo", texto: "Pedem " + ing.det + " (" + ing.comoLer + "), você tem " + nota, falta: ing.det - nota };
    }
    return { codigo: "sem-nota", texto: "Obrigatório, sem nota publicada" };
  };

  // ---------- Ajustes feitos pelo site (por você ou pelo Claude) ----------
  // Ficam no navegador e valem mais que a planilha e a curadoria.
  // Para voltar ao original, apague o ajuste na página da faculdade.
  AG.CAMPOS_AJUSTAVEIS = {
    nome: "Nome",
    curto: "Nome curto",
    cidade: "Cidade",
    tipo: "Tipo de faculdade",
    prioridade: "Posição na sua lista",
    grupo: "Grupo",
    plano: "Seu plano de aplicação",
    prazoTexto: "Prazo da aplicação",
    resultadoTexto: "Quando sai o resultado",
    chance: "Chance de entrar com bolsa ~100%",
    custo: "Custo anual total",
    aceitacao: "Taxa de aceitação",
    cobre: "Cobre 100% da necessidade?",
    needBlind: "Need-blind ou need-aware",
    bolsaForm: "Formulário de bolsa",
    bolsaPrazoTexto: "Prazo da bolsa",
    dependeCSS: "Depende do CSS?",
    taxa: "Taxa de inscrição",
    sat: "Mandar o SAT?",
    portfolio: "Portfólio de música",
    computacao: "Computação",
    anotacao: "O que falta",
    oQueFazer: "O que fazer",
    porque: "Por que essa nota",
    fortes: "Pontos fortes",
    fracos: "Pontos fracos",
    aviso: "Aviso",
  };

  // Qual plano um texto indica ("5/jan (Early Decision II)" -> "Early Decision II").
  // Se o texto cita mais de um plano ("ED II e RD: 15/jan"), devolve "".
  AG.lerPlano = function (texto) {
    let t = " " + AG.semAcento(texto) + " ";
    const achados = [];
    function tirar(re, nome) {
      if (re.test(t)) { achados.push(nome); t = t.replace(re, " "); }
    }
    tirar(/early decision (ii|2)\b|\bed ?(ii|2)\b/g, "Early Decision II");
    tirar(/restrictive early action|\brea\b/g, "Restrictive Early Action");
    tirar(/early decision( i| 1)?\b|\bed ?(i|1)?\b/g, "Early Decision I");
    tirar(/early action|\bea\b/g, "Early Action");
    tirar(/regular decision|\brd\b/g, "Regular Decision");
    tirar(/rolling/g, "Rolling");
    return achados.length === 1 ? achados[0] : "";
  };

  function aplicarAjustes(u) {
    const aj = AG.salvo.ler("ajustesUni", u.id, null) || {};
    u.ajustes = aj;
    u.original = {};
    Object.keys(aj).forEach(function (k) {
      if (!(k in AG.CAMPOS_AJUSTAVEIS)) return;
      u.original[k] = u[k];
      u[k] = k === "prioridade" ? Number(aj[k]) || u[k] : aj[k];
    });
    if ("inglesRegra" in aj || "inglesNota" in aj || "inglesTexto" in aj) {
      u.original.ingles = u.ingles;
      const ing = Object.assign({ comoLer: "mínimo", texto: "" }, u.ingles || {});
      if ("inglesRegra" in aj) ing.regra = aj.inglesRegra;
      if ("inglesNota" in aj) ing.det = aj.inglesNota === null || aj.inglesNota === "" ? null : Number(aj.inglesNota);
      if ("inglesTexto" in aj) ing.texto = aj.inglesTexto;
      if (!ing.regra) ing.regra = "obrigatorio";
      u.ingles = ing;
    }
  }

  // ---------- Universidades ----------
  // As faculdades da curadoria + as adicionadas (dados/adicionadas.js e
  // as que você adicionou pelo site; a do site vale mais se for a mesma).
  function montarUniversidades() {
  const salvas = AG.salvo.ler("extras", "universidades", []) || [];
  const doArquivo = (window.ADICIONADAS || []).filter(function (x) {
    return !salvas.some(function (s) { return s.id === x.id; });
  }).map(function (x) { return Object.assign({ doArquivo: true }, x); });
  const extras = doArquivo.concat(salvas);
  const base = C.universidades.concat(extras.map(function (x) { return Object.assign({ extra: true }, x); }));
  const universidades = base.map(function (c, posicaoCuradoria) {
    const chave = AG.chaveNome(c.nome);
    const u = {
      id: c.id,
      nome: c.nome.replace(/\s*\(.*\)\s*$/, ""),
      nomeCompleto: c.nome,
      curto: c.curto || c.nome,
      aeroporto: c.aeroporto || "",
      ingles: c.ingles || null,
      enviarExtra: c.enviar || [],
      info: c.info || [],
      aviso: c.aviso || "",
      correcao: c.correcao || "",
      links: c.links || [],
      prazosCuradoria: c.prazos || [],
      abas: {},
    };

    if (!c.extra) {
      ABAS_UNI.forEach(function (a) {
        const linha = a.indice[chave];
        if (linha) u.abas[a.nome] = { titulo: a.titulo, tabela: a.tabela, linha: linha };
      });
    } else if (c.linhas) {
      // Faculdade nivelada pelo site: tem uma "linha" em cada aba, com as
      // mesmas colunas das outras (c.linhas[aba][coluna] = valor)
      ABAS_UNI.forEach(function (a) {
        const valores = c.linhas[a.nome];
        if (!a.tabela || !valores) return;
        const linha = a.tabela.cabecalho.map(function (h, i) {
          if (i === a.col) return c.nome;
          return h in valores ? valores[h] : "";
        });
        u.abas[a.nome] = { titulo: a.titulo, tabela: a.tabela, linha: linha, doSite: true };
      });
    }

    function f(nomeAba, comeco) {
      const x = u.abas[nomeAba];
      return x ? AG.campo(x.tabela, x.linha, comeco) : "";
    }
    u.campo = f;

    u.prioridade = Number(f("1. Prioridade", "#")) || posicaoCuradoria + 1;
    u.cidade = f("2. Ficha completa", "Cidade") || f("4. Clima e cidade", "Cidade");
    u.tipo = f("2. Ficha completa", "Tipo");
    u.alunos = f("2. Ficha completa", "Nº de alunos");
    u.ranking = f("2. Ficha completa", "Rank EUA");
    u.custo = f("2. Ficha completa", "Custo anual");
    u.aceitacao = f("2. Ficha completa", "Taxa de aceita");
    u.internacionais = f("2. Ficha completa", "% internac");
    u.computacao = f("2. Ficha completa", "Tem Computa");
    u.needBlind = f("2. Ficha completa", "Need-blind");
    u.taxa = f("2. Ficha completa", "Taxa de inscri");
    u.fortes = f("2. Ficha completa", "Pontos fortes");
    u.fracos = f("2. Ficha completa", "Pontos fracos");
    u.prazoTexto = f("1. Prioridade", "Prazo da aplica");
    u.resultadoTexto = f("1. Prioridade", "Quando sai");
    u.bolsaPrazoTexto = f("1. Prioridade", "Prazo/form");
    u.bolsaForm = f("1. Prioridade", "Formulário de bolsa");
    u.dependeCSS = f("1. Prioridade", "Depende do CSS");
    u.cobre = f("1. Prioridade", "Cobre 100");
    u.chance = f("1. Prioridade", "Chance de entrar") || f("0. As 20 do Common App", "Chance estimada");
    u.portfolio = f("1. Prioridade", "Portfólio");
    u.sat = f("1. Prioridade", "Mandar SAT");
    u.pagaMes = f("1. Prioridade", "Você paga por mês");
    u.seguro = f("1. Prioridade", "Seguro-saúde");
    u.oQueFazer = f("1. Prioridade", "O que fazer");
    u.nota = f("0. As 20 do Common App", "NOTA FINAL");
    u.porque = f("0. As 20 do Common App", "Por quê");
    u.rodada = f("0. As 20 do Common App", "Rodada");
    u.janeiro = f("4. Clima e cidade", "Janeiro");
    u.julho = f("4. Clima e cidade", "Julho");
    u.neve = f("4. Clima e cidade", "Neve");
    u.aeroportoNome = f("4. Clima e cidade", "Aeroporto");
    u.voos = f("4. Clima e cidade", "Voos desde");
    u.viagem = f("4. Clima e cidade", "Tempo de viagem");
    u.tenisCoberto = f("4. Clima e cidade", "Quadra de t");
    u.statusPlanilha = f("Minhas inscrições", "Status") || "Não comecei";
    // Seu plano (RD, ED II...): vem da aba "Minhas inscrições"; a aba 1 lista
    // os planos que a faculdade oferece, então só vale se citar um só.
    u.plano = AG.lerPlano(f("Minhas inscrições", "Prazo")) || AG.lerPlano(u.prazoTexto);
    u.anotacao = f("Minhas inscrições", "Anotação");
    u.nas20 = f("Minhas inscrições", "Nas 20") || f("1. Prioridade", "Entra nas 20");
    u.grupo = /^sim/i.test(String(u.nas20)) ? "common" : "reserva";
    if (c.extra) {
      // Faculdade adicionada pelo site: os campos vêm de c.linhas e c.campos
      u.extra = true;
      u.nivelada = !!c.linhas;
      u.doArquivo = !!c.doArquivo; // vem de dados/adicionadas.js
      u.adicionadaEm = c.adicionadaEm || "";
      u.niveladaEm = c.niveladaEm || "";
      u.fontes = c.fontes || [];
      u.prioridade = 100 + posicaoCuradoria;
      u.camposExtra = c.campos || {};
      Object.keys(c.campos || {}).forEach(function (k) {
        if (k in AG.CAMPOS_AJUSTAVEIS) u[k] = k === "prioridade" ? Number(c.campos[k]) || u.prioridade : c.campos[k];
      });
    }
    // Correções escritas na curadoria por cima da planilha (ex.: o que a
    // faculdade respondeu por e-mail). Ajustes feitos pelo site ainda valem mais.
    const corrige = c.planilha || {};
    Object.keys(corrige).forEach(function (k) {
      if (k in AG.CAMPOS_AJUSTAVEIS) u[k] = corrige[k];
    });
    // Se a curadoria corrigiu o formulário de bolsa, o "o que enviar" dela é a regra
    u.bolsaDaCuradoria = "bolsaForm" in corrige;
    aplicarAjustes(u);
    if (u.grupo !== "common") u.grupo = "reserva";
    return u;
  });

  posicionar(universidades);
  return universidades;
  }

  // Ordem da lista (nº 1, 2, 3...). As da planilha seguem o # da planilha.
  // As adicionadas pelo site entram pela NOTA FINAL: logo antes da primeira
  // que tem nota menor. Quem tem a posição ajustada ("põe a Carleton em 5º")
  // entra logo antes de quem hoje está nessa posição. Depois renumera 1, 2, 3...
  function posicionar(universidades) {
    const planilha = universidades.filter(function (u) { return !u.extra; })
      .sort(function (a, b) { return a.prioridade - b.prioridade; });
    const ultima = planilha.length ? planilha[planilha.length - 1].prioridade : 0;
    universidades.forEach(function (u, i) {
      const ajustada = u.ajustes && "prioridade" in u.ajustes;
      const escolhida = u.extra && (ajustada || (u.camposExtra && "prioridade" in u.camposExtra));
      if (ajustada || escolhida) {
        u.ordem = u.prioridade - 0.5;
      } else if (u.extra) {
        const n = Number(u.nota);
        if (n > 0) {
          const abaixo = planilha.filter(function (x) { return !(Number(x.nota) >= n); })[0];
          u.ordem = abaixo ? abaixo.prioridade - 0.5 : ultima + 0.5;
        } else {
          u.ordem = 1000 + i;
        }
      } else {
        u.ordem = u.prioridade;
      }
    });
    universidades.sort(function (a, b) { return a.ordem - b.ordem; });
    universidades.forEach(function (u, i) {
      u.prioridade = i + 1;
      // Nas linhas feitas pelo site, a posição e a nota aparecem também nas abas
      Object.keys(u.abas).forEach(function (nome) {
        const x = u.abas[nome];
        if (!x.doSite) return;
        x.tabela.cabecalho.forEach(function (h, j) {
          const hs = AG.semAcento(h);
          if (h === "#" || hs.indexOf("no ranking") !== -1) x.linha[j] = u.prioridade;
          else if (hs.indexOf("nota final") === 0 && u.nota !== "") x.linha[j] = u.nota;
        });
      });
    });
  }

  // Id curto e único para uma faculdade nova ("Carleton College" -> "carleton")
  AG.novoIdUniversidade = function (nome) {
    const baseId = AG.chaveNome(nome).replace(/\s+/g, "-").slice(0, 30) || "faculdade";
    let id = baseId;
    let n = 2;
    while (AG.modelo.porId[id]) id = baseId + "-" + n++;
    return id;
  };

  // Status: o que você mudou no site vale mais que a planilha
  AG.statusDe = function (u) {
    return AG.salvo.ler("status", u.id, u.statusPlanilha);
  };

  // ---------- O que enviar (checklist de cada faculdade) ----------
  AG.checklistDe = function (u) {
    const itens = [];
    function add(id, texto, detalhe) {
      itens.push({ id: u.id + ":" + id, texto: texto, detalhe: detalhe || "" });
    }
    const extras = u.enviarExtra.join(" ");
    add("app", "Aplicação enviada no Common App (dados, redação principal, atividades)");
    add("suplemento", "Perguntas e redações extras desta faculdade (writing supplement)", "Veja na aba da faculdade dentro do Common App.");
    add("escola", "Escola enviou School Report, carta do counselor e histórico traduzido");
    add("cartas", "Cartas de professores atribuídas a esta faculdade no Common App");

    const ing = u.ingles;
    if (ing && ing.regra === "opcional") add("ingles", "Inglês: decidir se manda o Duolingo (aqui é opcional)", ing.texto);
    else if (ing && ing.regra === "incentivado") add("ingles", "Inglês: decidir se manda o Duolingo (incentivado, não obrigatório)", ing.texto);
    else add("ingles", "Duolingo oficial enviado para esta faculdade", ing ? ing.texto : "Confirme no site se exigem prova de inglês e qual nota.");

    if (u.bolsaForm && !u.bolsaDaCuradoria && !/CSS|ISFAA|ISAFA|BISAFA|Aid Form|ajuda|bolsa|Finances|financial aid/i.test(extras)) {
      add("bolsa", "Bolsa: " + u.bolsaForm, u.bolsaPrazoTexto ? "Prazo: " + u.bolsaPrazoTexto : "");
    }
    u.enviarExtra.forEach(function (texto, i) { add("extra" + i, texto); });

    if (u.portfolio && !/^veja no common app/i.test(String(u.portfolio)) && !/portf|SlideRoom|arts supplement|percuss|música/i.test(extras)) {
      add("musica", "Música: " + u.portfolio);
    }
    return itens;
  };

  AG.progressoChecklist = function (u) {
    const itens = AG.checklistDe(u);
    const feitos = itens.filter(function (i) { return AG.salvo.ler("checklist", i.id, false); }).length;
    return { feitos: feitos, total: itens.length };
  };

  // ---------- Prazos (eventos com data) ----------
  // Curadoria + prazos que você adicionou pelo site. Ajustes de prazo
  // (data, texto, tipo, escondido) ficam no grupo "ajustesPrazo".
  function montarEventos(universidades, porId) {
    const eventos = [];
    const ocultos = [];
    function incluir(ev) {
      const aj = AG.salvo.ler("ajustesPrazo", ev.id, null);
      if (aj) {
        ev.original = { data: ev.data, texto: ev.texto, tipo: ev.tipo, aprox: ev.aprox };
        ev.ajustado = true;
        if (aj.data) ev.data = aj.data;
        if (aj.texto) ev.texto = aj.texto;
        if (aj.tipo) ev.tipo = aj.tipo;
        if ("aprox" in aj) ev.aprox = !!aj.aprox;
        if (aj.oculto) { ocultos.push(ev); return; }
      }
      eventos.push(ev);
    }
    universidades.forEach(function (u) {
      u.prazosCuradoria.forEach(function (p, i) {
        incluir({ id: u.id + ":" + i, data: p.data, tipo: p.tipo, texto: p.texto, aprox: !!p.aprox, uni: u });
      });
    });
    (C.eventosGerais || []).forEach(function (p, i) {
      incluir({ id: "geral:" + i, data: p.data, tipo: p.tipo, texto: p.texto, detalhe: p.detalhe || "", aprox: !!p.aprox, uni: null });
    });
    AG.salvo.ler("extras", "prazos", []).forEach(function (p) {
      if (p.uniId && !porId[p.uniId]) return;
      incluir({ id: p.id, data: p.data, tipo: p.tipo, texto: p.texto, detalhe: p.detalhe || "", aprox: !!p.aprox,
        uni: p.uniId ? porId[p.uniId] : null, extra: true });
    });
    eventos.sort(function (a, b) {
      if (a.data !== b.data) return a.data < b.data ? -1 : 1;
      const pa = a.uni ? a.uni.prioridade : 0;
      const pb = b.uni ? b.uni.prioridade : 0;
      return pa - pb;
    });
    universidades.forEach(function (u) {
      u.eventos = eventos.filter(function (e) { return e.uni === u; });
    });
    return { eventos: eventos, ocultos: ocultos };
  }

  AG.eventoFeito = function (ev) {
    return !!AG.salvo.ler("prazosFeitos", ev.id, false);
  };

  // Próximo prazo de aplicação ainda por vir
  AG.proximoPrazo = function (u) {
    const futuros = u.eventos.filter(function (e) { return AG.data.diasAte(e.data) >= 0 && e.tipo !== "resultado"; });
    return futuros[0] || null;
  };

  AG.TIPOS_PRAZO = {
    aplicacao: "Aplicação",
    bolsa: "Bolsa",
    ingles: "Inglês",
    portfolio: "Portfólio",
    resultado: "Resultado",
    decisao: "Decisão",
    tarefa: "Tarefa",
  };

  // ---------- Community colleges (aba 8) ----------
  const ABA_CC = "8. Community colleges";
  const ranking = AG.acharTabela(ABA_CC, function (l) { return l[0] === "Posição"; });
  const custoVida = AG.acharTabela(ABA_CC, function (l) { return l[0] === "Community college" && /^Aluguel/.test(String(l[2])); });
  const musica = AG.acharTabela(ABA_CC, function (l) { return l[0] === "Community college" && /^Música/.test(String(l[1])); });
  const viagem = AG.acharTabela(ABA_CC, function (l) { return l[0] === "Community college" && /^Aeroporto/.test(String(l[2])); });

  function passosComoAplicar() {
    const linhas = P.abas[ABA_CC] || [];
    const passos = [];
    let titulo = "";
    let dentro = false;
    for (let i = 0; i < linhas.length; i++) {
      const t = String(linhas[i][0] || "");
      if (/^COMO APLICAR/i.test(t)) { dentro = true; titulo = t; continue; }
      if (dentro) {
        if (preenchidas(linhas[i]) === 0) break;
        passos.push(t);
      }
    }
    return { titulo: titulo, passos: passos };
  }

  function tituloSecao(regex) {
    const linhas = P.abas[ABA_CC] || [];
    for (let i = 0; i < linhas.length; i++) {
      if (regex.test(String(linhas[i][0] || ""))) return String(linhas[i][0]);
    }
    return "";
  }

  AG.community = {
    titulo: String(((P.abas[ABA_CC] || [])[0] || [""])[0] || ""),
    ranking: ranking,
    custoVida: custoVida,
    musica: musica,
    viagem: viagem,
    comoAplicar: passosComoAplicar(),
    tituloCusto: tituloSecao(/^CUSTO DE VIDA/i),
    tituloMusica: tituloSecao(/^MÚSICA/i),
    tituloViagem: tituloSecao(/^VIAGEM/i),
    indices: {
      custo: indicePorNome(custoVida, 0),
      musica: indicePorNome(musica, 0),
      viagem: indicePorNome(viagem, 0),
    },
  };

  // ---------- Transferência (aba 9) ----------
  const ABA_TR = "9. Transferência";
  const transf = AG.acharTabela(ABA_TR, function (l) { return l[0] === "Grupo"; });
  function planoDoisAnos() {
    const linhas = P.abas[ABA_TR] || [];
    const itens = [];
    let titulo = "";
    let dentro = false;
    for (let i = 0; i < linhas.length; i++) {
      const t = String(linhas[i][0] || "");
      if (/^PLANO PARA OS 2 ANOS/i.test(t)) { dentro = true; titulo = t; continue; }
      if (dentro && preenchidas(linhas[i]) > 0) itens.push(String(linhas[i][1] || linhas[i][0]));
    }
    return { titulo: titulo, itens: itens };
  }
  AG.transferencia = {
    intro: String(((P.abas[ABA_TR] || [])[0] || [""])[0] || ""),
    tabela: transf,
    plano: planoDoisAnos(),
  };

  AG.modelo = {
    planilha: P,
    curadoria: C,
    universidades: [],
    porId: {},
    eventos: [],
    eventosOcultos: [],
    abasUni: ABAS_UNI,
    aba: aba,
  };

  // Monta (ou remonta, depois de um ajuste) faculdades e prazos.
  // As telas sempre leem AG.modelo, então basta remontar e redesenhar.
  AG.remontarModelo = function () {
    const universidades = montarUniversidades();
    const porId = {};
    universidades.forEach(function (u) { porId[u.id] = u; });
    const ev = montarEventos(universidades, porId);
    AG.modelo.universidades = universidades;
    AG.modelo.porId = porId;
    AG.modelo.eventos = ev.eventos;
    AG.modelo.eventosOcultos = ev.ocultos;
  };
  AG.remontarModelo();
})();
