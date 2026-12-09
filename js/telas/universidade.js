// =====================================================================
// Tela: uma universidade (tudo sobre ela)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function fato(rotulo, valor, obs) {
    if (valor === "" || valor === null || valor === undefined) return null;
    return el("div", { class: "fato" },
      el("dt", null, rotulo),
      el("dd", null, typeof valor === "number" ? AG.formatarValor(valor) : AG.comLinks(valor), obs ? el("span", { class: "fato-obs" }, obs) : null)
    );
  }

  function blocoPrazos(u) {
    if (!u.eventos.length) {
      return el("p", { class: "vazio" }, "Sem data fixa nos dados. Veja o texto da planilha: " + (u.prazoTexto || "—"));
    }
    return el("ul", { class: "prazos-uni" }, u.eventos.map(function (ev) {
      const feito = AG.eventoFeito(ev);
      const caixa = el("input", {
        type: "checkbox",
        checked: feito ? true : null,
        "aria-label": "Marcar como feito: " + ev.texto,
        onchange: function () {
          AG.salvo.escrever("prazosFeitos", ev.id, caixa.checked ? true : null);
          linha.classList.toggle("feito", caixa.checked);
          AG.limpar(chip).appendChild(AG.chipPrazo(ev.data, caixa.checked));
        },
      });
      const chip = el("span", null, AG.chipPrazo(ev.data, feito));
      const linha = el("li", { class: "prazo-uni" + (feito ? " feito" : "") },
        el("label", { class: "prazo-uni-caixa" }, caixa),
        el("span", { class: "prazo-uni-data" },
          el("strong", null, AG.data.curta(ev.data)),
          el("span", null, AG.data.semana(ev.data))),
        el("span", { class: "prazo-uni-texto" },
          el("span", { class: "tag-tipo t-" + ev.tipo }, AG.TIPOS_PRAZO[ev.tipo] || ev.tipo),
          " " + ev.texto + (ev.aprox ? " (aprox.)" : "") + (ev.extra ? " (adicionado)" : ev.ajustado ? " (ajustado)" : ""),
          " ", AG.mudarDataPrazo(ev)),
        chip
      );
      return linha;
    }));
  }

  // O que foi mudado pelo site (por você ou pelo Claude), com "voltar ao original"
  function blocoAjustes(u) {
    const chaves = Object.keys(u.ajustes || {});
    const prazos = u.eventos.filter(function (e) { return e.ajustado || e.extra; })
      .concat(AG.modelo.eventosOcultos.filter(function (e) { return e.uni === u; }));
    if (!chaves.length && !prazos.length && !u.extra) return null;
    const rotulos = Object.assign({ inglesRegra: "Inglês: regra", inglesNota: "Inglês: nota mínima", inglesTexto: "Inglês: explicação" }, AG.CAMPOS_AJUSTAVEIS);
    function voltar(grupo, id, campo) {
      const atual = Object.assign({}, AG.salvo.ler(grupo, id, {}));
      if (campo) delete atual[campo];
      AG.salvo.escrever(grupo, id, campo && Object.keys(atual).length ? atual : null);
      AG.aviso("Voltou ao original.");
      AG.redesenhar();
    }
    const itens = chaves.map(function (k) {
      const original = u.original && k in u.original ? u.original[k] : undefined;
      return el("li", null,
        el("span", null, el("strong", null, (rotulos[k] || k) + ": "), String(u.ajustes[k] === null ? "sem nota" : u.ajustes[k]),
          original !== undefined && typeof original !== "object" && original !== "" ? el("span", { class: "fraco" }, " (antes: " + original + ")") : null),
        el("button", { type: "button", class: "botao-icone", onclick: function () { voltar("ajustesUni", u.id, k); } }, "Voltar ao original"));
    }).concat(prazos.map(function (e) {
      const texto = e.extra ? "Prazo adicionado: " + AG.data.curta(e.data) + " — " + e.texto
        : (AG.salvo.ler("ajustesPrazo", e.id, {}) || {}).oculto ? "Prazo escondido: " + e.texto : "Prazo ajustado: " + AG.data.curta(e.data) + " — " + e.texto;
      return el("li", null, el("span", null, texto),
        el("button", { type: "button", class: "botao-icone", onclick: function () {
          if (e.extra) {
            AG.salvo.escrever("extras", "prazos", AG.salvo.ler("extras", "prazos", []).filter(function (x) { return x.id !== e.id; }));
            AG.redesenhar();
          } else voltar("ajustesPrazo", e.id, null);
        } }, e.extra ? "Apagar" : "Voltar ao original"));
    }));
    return AG.secao("Mudanças feitas pelo site",
      el("div", null,
        u.extra ? el("p", { class: "bloco-desc" }, "Esta faculdade foi adicionada " + (u.doArquivo ? "no arquivo dados/adicionadas.js" : "pelo site") + (u.adicionadaEm ? " em " + AG.data.longa(u.adicionadaEm) : "") + " e não está na planilha" +
          (u.nivelada ? ". O Claude pesquisou e preencheu as mesmas colunas das outras" + (u.niveladaEm ? " em " + AG.data.longa(u.niveladaEm) : "") + ". " : ". Ainda falta pesquisar o resto das informações. "),
          AG.chat ? el("button", { type: "button", class: "botao-icone", onclick: function () {
            AG.chat.abrir(AG.claudeContexto.pedidoNivelar(u.nome, u.id), true, AG.OPCOES_NIVELAR);
          } }, u.nivelada ? "Pesquisar de novo" : "Nivelar com as outras") : null, " ",
          u.doArquivo ? "Para tirar do site, apague a parte dela em dados/adicionadas.js (ou mude o status para Desisti)." : el("button", { type: "button", class: "botao-icone", onclick: function () {
            if (!confirm("Tirar a " + u.nome + " do site?")) return;
            AG.salvo.escrever("extras", "universidades", AG.salvo.ler("extras", "universidades", []).filter(function (x) { return x.id !== u.id; }));
            AG.irPara("#/universidades");
          } }, "Tirar do site")) : null,
        itens.length ? el("ul", { class: "lista-ajustes" }, itens) : null,
        u.extra && u.fontes && u.fontes.length ? el("p", { class: "bloco-desc" }, "Fontes da pesquisa: ",
          u.fontes.map(function (f, i) { return [i ? " · " : "", el("a", { href: f, target: "_blank", rel: "noopener" }, f.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60))]; })) : null),
      { descricao: "Valem mais que a planilha. Ficam salvas " + AG.ondeSalva() + "." });
  }

  function blocoIngles(u) {
    const sit = AG.situacaoIngles(u);
    const ing = u.ingles;
    return el("div", { class: "ingles-bloco ingles-" + sit.codigo },
      el("p", { class: "ingles-situacao" }, sit.texto),
      ing && ing.det ? AG.reguaIngles(u) : null,
      el("p", { class: "ingles-texto" }, ing ? ing.texto : "Ainda não pesquisei o que esta faculdade pede de inglês. Confira no site antes de enviar."),
      ing && ing.fonte ? el("p", { class: "ingles-fonte" }, "Fonte: ", el("a", { href: ing.fonte, target: "_blank", rel: "noopener" }, ing.fonte.replace(/^https?:\/\/(www\.)?/, ""))) : null
    );
  }

  function blocoChecklist(u, aoMudar) {
    const itens = AG.checklistDe(u);
    const progresso = el("div");
    function atualizar() {
      const p = AG.progressoChecklist(u);
      AG.limpar(progresso).appendChild(AG.barraProgresso(p.feitos, p.total, "O que enviar"));
      if (aoMudar) aoMudar();
    }
    const lista = el("div", { class: "checklist" }, itens.map(function (i) {
      return AG.caixa("checklist", i.id, i.texto, i.detalhe, atualizar);
    }));
    atualizar();
    const info = u.info.length ? el("div", { class: "bom-saber" },
      el("p", { class: "bom-saber-titulo" }, "Bom saber"),
      el("ul", null, u.info.map(function (t) { return el("li", null, t); }))) : null;
    return el("div", null, progresso, lista, info);
  }

  AG.telas.universidade = function (alvo, params) {
    const u = AG.modelo.porId[params[0]];
    if (!u) {
      alvo.appendChild(AG.cabecalhoPagina("Universidade não encontrada", "Esse endereço não corresponde a nenhuma faculdade da lista."));
      alvo.appendChild(el("a", { class: "botao", href: "#/universidades" }, "Ver todas as universidades"));
      return;
    }

    const lista = AG.modelo.universidades;
    const i = lista.indexOf(u);
    const anterior = lista[i - 1], proxima = lista[i + 1];

    alvo.appendChild(el("nav", { class: "trilha", "aria-label": "Navegação" },
      el("a", { href: "#/universidades" }, "Todas as universidades"),
      el("span", { class: "trilha-vizinhas" },
        anterior ? el("a", { href: "#/universidade/" + anterior.id }, "Anterior: " + anterior.curto) : null,
        proxima ? el("a", { href: "#/universidade/" + proxima.id }, "Próxima: " + proxima.curto) : null
      )
    ));

    // Cabeçalho
    const rota = u.aeroporto ? "GRU – " + u.aeroporto : "";
    alvo.appendChild(el("header", { class: "uni-topo" },
      el("div", { class: "uni-topo-texto" },
        el("p", { class: "uni-topo-pos" }, u.grupo === "common" ? "Nº " + u.prioridade + " na sua lista, no Common App" : "Nº " + u.prioridade + " na sua lista, reserva (fora das 20)"),
        el("h1", { class: "pagina-titulo" }, u.nome),
        el("p", { class: "pagina-sub" }, [u.cidade, u.tipo].filter(Boolean).join(". ")),
        rota ? el("p", { class: "uni-rota" }, el("span", { class: "uni-rota-codigo" }, rota),
          u.viagem && !/^confirmar/i.test(String(u.viagem)) ? " " + u.viagem : "") : null,
        AG.temNoMapa && AG.temNoMapa(u.id) ? el("p", { class: "uni-mapa-link" }, el("a", { href: "#/mapa/" + u.id }, "Ver no mapa 3D")) : null
      ),
      el("div", { class: "uni-topo-status" },
        el("label", { class: "rotulo-campo" }, "Status da inscrição"),
        AG.seletorStatus(u),
        AG.chat ? el("button", { type: "button", class: "botao-icone", onclick: function () {
          AG.chat.abrir("Sobre a " + u.nome + ": ");
        } }, "Perguntar ao Claude sobre ela") : null
      )
    ));

    if (u.correcao) alvo.appendChild(el("p", { class: "aviso-correcao", role: "note" }, el("strong", null, "Atualizado: "), u.correcao));
    if (u.aviso) alvo.appendChild(el("p", { class: "aviso-uni", role: "note" }, u.aviso));

    // Duas colunas: o que enviar | prazos + inglês
    const colA = el("div", { class: "uni-col" },
      AG.secao("O que enviar", blocoChecklist(u), { descricao: "Marque conforme for fazendo. Fica salvo " + AG.ondeSalva() + "." }),
      AG.secao("Anotações", el("div", null,
        u.anotacao ? el("p", { class: "anotacao-planilha" }, el("strong", null, "Da sua planilha: "), u.anotacao) : null,
        u.oQueFazer ? el("p", { class: "anotacao-planilha" }, el("strong", null, "O que fazer (aba 1): "), u.oQueFazer) : null,
        AG.notaSalva("notasUni", u.id, "Suas notas sobre a " + u.curto, "Ex.: e-mails enviados, dúvidas para perguntar. Não guarde senhas aqui.")
      )),
      AG.secao("Tarefas sobre ela", el("div", null,
        AG.listaTarefasPedidas(AG.tarefasPedidas.daUni(u.id), { semUni: true, vazio: "Nenhuma tarefa pedida sobre a " + u.curto + "." }),
        el("a", { class: "botao-texto", href: "#/tarefas/" + u.id },
          AG.nuvem.usuario() && !AG.nuvem.aprova() ? "Pedir ao Gustavo uma tarefa sobre a " + u.curto + " →" : "Adicionar uma tarefa sobre a " + u.curto + " →"))),
      blocoAjustes(u)
    );
    const colB = el("div", { class: "uni-col" },
      AG.secao("Prazos", blocoPrazos(u)),
      AG.secao("Inglês", blocoIngles(u)),
      u.links.length ? AG.secao("Links oficiais", AG.listaLinks(u.links)) : null
    );
    alvo.appendChild(el("div", { class: "uni-colunas" }, colA, colB));

    // Resumo rápido
    alvo.appendChild(AG.secao("Resumo", el("dl", { class: "fatos" },
      fato("Custo anual total", typeof u.custo === "number" ? AG.dolares(u.custo) : u.custo),
      fato("Cobre 100% da necessidade?", u.cobre),
      fato("Chance de entrar com bolsa ~100%", u.chance, "estimativa da planilha"),
      fato("Formulário de bolsa", u.bolsaForm),
      fato("Prazo da bolsa", u.bolsaPrazoTexto),
      fato("Depende do CSS?", u.dependeCSS),
      fato("Need-blind ou need-aware", u.needBlind),
      fato("Taxa de aceitação", u.aceitacao),
      fato("Internacionais", u.internacionais),
      fato("Computação", u.computacao),
      fato("Taxa de inscrição", u.taxa),
      fato("Mandar o SAT 1110?", u.sat),
      fato("Você paga por mês (R$, estimativa)", u.pagaMes),
      fato("Seguro-saúde", u.seguro),
      fato("Quando sai o resultado", u.resultadoTexto),
      fato("Janeiro (mín/máx °C)", u.janeiro),
      fato("Julho (mín/máx °C)", u.julho),
      fato("Neve", u.neve),
      fato("Tênis coberto", u.tenisCoberto),
      fato("Voos desde Guarulhos", u.voos),
      fato("Aeroporto mais perto", u.aeroportoNome)
    )));

    if (u.fortes || u.fracos || u.porque) {
      alvo.appendChild(AG.secao("Prós e contras", el("div", { class: "pros-contras" },
        u.fortes ? el("div", { class: "pro" }, el("h3", null, "A favor"), el("p", null, u.fortes)) : null,
        u.fracos ? el("div", { class: "contra" }, el("h3", null, "Contra"), el("p", null, u.fracos)) : null,
        u.porque ? el("div", { class: "porque" }, el("h3", null, "Por que essa nota"), el("p", null, u.porque)) : null
      )));
    }

    // Tudo da planilha, aba por aba
    const dobras = AG.modelo.abasUni.filter(function (a) { return u.abas[a.nome]; }).map(function (a) {
      const x = u.abas[a.nome];
      return AG.detalhes(a.titulo, AG.listaCampos(x.tabela.cabecalho, x.linha), false, "aba “" + a.nome + "”");
    });
    if (!dobras.length) return;
    alvo.appendChild(AG.secao("Tudo o que está na planilha", el("div", { class: "dobras" }, dobras),
      { descricao: "Cada aba da sua planilha, só com a linha desta faculdade." }));
  };
})();
