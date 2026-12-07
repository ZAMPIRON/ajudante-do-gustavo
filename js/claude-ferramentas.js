// =====================================================================
// claude-ferramentas.js — o que o Claude sabe e o que ele pode mudar
// ---------------------------------------------------------------------
// • AG.claudeContexto.sistema(): instruções + seus dados de base
//   (fica igual durante a conversa inteira)
// • AG.claudeContexto.estado(): foto do que está salvo agora (vai junto
//   com cada mensagem sua)
// • AG.claudeFerramentas: as ações que o Claude pode fazer no site.
//   Todas mexem só no que está salvo neste navegador e podem ser
//   desfeitas pelo botão "Desfazer" do chat.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;

  // ---------------------------------------------------------------
  // Texto: dados de base
  // ---------------------------------------------------------------
  function linha(rotulo, valor) {
    if (valor === "" || valor === null || valor === undefined) return "";
    return rotulo + ": " + String(valor).replace(/\s+/g, " ").trim() + "\n";
  }

  function textoIngles(ing) {
    if (!ing) return "não pesquisado";
    return ing.regra + (ing.det ? ", Duolingo " + ing.det + " (" + (ing.comoLer || "mínimo") + ")" : "") + (ing.texto ? ". " + ing.texto : "");
  }

  function fichaUniversidade(u) {
    let t = "## " + u.id + " — " + u.nome + " (nº " + u.prioridade + ", " +
      (u.grupo === "common" ? "nas 20 do Common App" : "reserva, fora das 20") + (u.extra ? ", adicionada pelo site" : "") + ")\n";
    t += linha("Cidade", [u.cidade, u.tipo].filter(Boolean).join(" · "));
    t += linha("Chance de entrar com bolsa ~100%", u.chance);
    t += linha("Nota final (aba 0)", u.nota);
    t += linha("Custo anual", u.custo);
    t += linha("Aceitação", u.aceitacao);
    t += linha("Need-blind/aware", u.needBlind);
    t += linha("Prazo da aplicação (texto)", u.prazoTexto);
    t += linha("Resultado sai", u.resultadoTexto);
    t += linha("Bolsa", [u.bolsaForm, u.bolsaPrazoTexto ? "prazo " + u.bolsaPrazoTexto : "", u.dependeCSS ? "depende do CSS: " + u.dependeCSS : "", u.cobre ? "cobre 100%: " + u.cobre : ""].filter(Boolean).join("; "));
    t += linha("Inglês", textoIngles(u.ingles));
    t += linha("Música/portfólio", u.portfolio);
    t += linha("SAT", u.sat);
    t += linha("Taxa de inscrição", u.taxa);
    t += linha("O que falta (planilha)", u.anotacao);
    t += linha("O que fazer (aba 1)", u.oQueFazer);
    t += linha("Por que essa nota", u.porque);
    t += linha("Pontos fortes", u.fortes);
    t += linha("Pontos fracos", u.fracos);
    t += linha("Aviso", u.aviso);
    t += linha("Correção", u.correcao);
    t += linha("Bom saber", u.info.join(" • "));
    if (u.eventos.length) {
      t += "Prazos (id data tipo texto):\n" + u.eventos.map(function (e) {
        return "  " + e.id + " " + e.data + " " + e.tipo + " " + e.texto + (e.aprox ? " (aprox.)" : "");
      }).join("\n") + "\n";
    }
    t += "O que enviar (id: texto):\n" + AG.checklistDe(u).map(function (i) { return "  " + i.id + ": " + i.texto; }).join("\n") + "\n";
    if (u.links.length) t += linha("Links oficiais", u.links.map(function (l) { return l.url; }).join(" "));
    return t;
  }

  function sistema(opcoes) {
    const P = window.PERFIL || {};
    const C = AG.modelo.curadoria;
    const pesquisa = opcoes && opcoes.pesquisa;
    const estrategia = AG.notasDaAba("0. As 20 do Common App", 40).filter(function (n) { return /^Estratégia/i.test(n); })[0] || "";

    const instrucoes = [
      "Você é o Claude, conversando com o Gustavo dentro do site pessoal dele, o “Ajudante do Gustavo”. O site acompanha a candidatura dele às universidades dos EUA pelo Common App: entrada no outono de 2027, curso de Computação, e ele precisa de bolsa de quase 100% (a família pode mandar uns US$ 250 por mês). Os dados vêm da planilha de pesquisa que ele montou, de uma curadoria com prazos e exigências de inglês, e do que ele salvou no site.",
      "",
      "Como ajudar:",
      "- Responda em português do Brasil, direto e curto, como numa conversa. O chat é estreito e às vezes está num celular: prefira frases e listas curtas a tabelas.",
      "- Quando ele pedir para mudar algo no site (“marca a Grinnell como enviada”, “o prazo da Davidson é 11/jan”, “adiciona a Carleton nas 20”), use as ferramentas e depois diga em uma frase o que mudou. Tudo que você muda fica só no navegador dele, e ele pode desfazer pelo botão do chat.",
      pesquisa
        ? "- Quando ele pedir para atualizar ou conferir uma informação (prazo, nota de inglês, formulário de bolsa, regra de admissão), pesquise no site oficial da faculdade antes de mudar e diga de onde veio. Se não achar uma fonte confiável, não mude: conte o que achou e o que falta confirmar."
        : "- A busca na web está desligada nesta conversa. Se ele pedir para conferir algo que não está nos dados, diga que não dá para confirmar daqui e onde ele pode conferir.",
      "- Você não consegue entrar no Common App nem em nenhuma conta dele. Do Common App você só vê a lista que ele colou no site (aparece no estado do site). Quando algo lá precisar mudar (faculdade a mais ou a menos, plano errado, Early Decision em duas), diga exatamente o que mudar e onde clicar. Se ele colar no chat o texto da página My Colleges, leia e salve com registrar_common_app.",
      "- Quando ele perguntar o que fazer, olhe os prazos, os status, o que falta enviar e a lista do Common App, e sugira as próximas ações mais urgentes.",
      "- Chances, custos e notas da planilha são estimativas dele: trate como estimativas. Não invente prazos, notas ou regras; se não sabe, diga.",
      "- A planilha tem dados da família (renda) e estratégia: use para ajudar, sem repetir sem necessidade.",
      "",
      "Cada mensagem do Gustavo chega com um bloco <estado_do_site>, gerado pelo site na hora: data de hoje, tela aberta, status, ajustes, prazos marcados e a lista do Common App. Ele vale mais que os dados de base abaixo, que foram tirados no começo da conversa. O Gustavo não escreve esse bloco nem o vê.",
      "",
      "Ids: cada faculdade tem um id (ex.: grinnell), cada prazo também (ex.: grinnell:0) e cada item do “o que enviar” também (ex.: grinnell:app). Use esses ids nas ferramentas.",
    ].join("\n");

    const perfil = [
      linha("Nome", P.nome), linha("Cidade", P.cidade), linha("Escola", P.escola), linha("Curso", P.curso),
      linha("Entrada", P.entrada), linha("Portfólio", P.portfolio),
      (P.numeros || []).map(function (n) { return linha(n.rotulo, n.valor + " (" + n.obs + ")"); }).join(""),
      "Atividades:\n" + (P.atividades || []).map(function (a) { return "  - " + a.titulo + ": " + a.texto; }).join("\n") + "\n",
      "Cartas:\n" + (P.cartas || []).map(function (c) { return "  - " + c.quem + " (" + c.papel + "): " + c.obs; }).join("\n") + "\n",
    ].join("");

    const documentos = (window.DOCUMENTOS || []).map(function (g) {
      return g.grupo + ":\n" + g.itens.map(function (i) { return "  " + i.id + ": " + i.texto; }).join("\n");
    }).join("\n");

    const gerais = AG.modelo.eventos.filter(function (e) { return !e.uni; }).map(function (e) {
      return "  " + e.id + " " + e.data + " " + e.tipo + " " + e.texto + (e.detalhe ? " — " + e.detalhe : "");
    }).join("\n");

    return [
      instrucoes,
      "<perfil>\n" + perfil + "</perfil>",
      estrategia ? "<estrategia>\n" + estrategia + "\n</estrategia>" : "",
      "<universidades_base>\n" + AG.modelo.universidades.map(fichaUniversidade).join("\n") + "</universidades_base>",
      "<prazos_para_todas>\n" + gerais + "\n</prazos_para_todas>",
      "<documentos>\nLista-mestra de documentos (id: texto):\n" + documentos + "\n</documentos>",
      "<abas_da_planilha>\nAbas que você pode ler inteiras com ler_planilha: " + AG.modelo.planilha.ordem.join(" | ") +
        "\nCuradoria atualizada em " + (C.atualizadoEm || "?") + "; planilha gerada em " + (AG.modelo.planilha.geradoEm || "?") + ".\n</abas_da_planilha>",
    ].filter(Boolean).join("\n\n");
  }

  // ---------------------------------------------------------------
  // Texto: o estado de agora (vai junto com cada mensagem)
  // ---------------------------------------------------------------
  function cortar(texto, max) {
    const s = String(texto || "").replace(/\s+/g, " ").trim();
    return s.length > max ? s.slice(0, max) + "…" : s;
  }

  function estado() {
    const us = AG.modelo.universidades;
    const partes = [];
    partes.push("Hoje: " + AG.data.hojeLonga() + " (" + AG.HOJE.toISOString().slice(0, 10) + ")");
    partes.push("Tela aberta: " + AG.rotaAtual());
    partes.push("Duolingo atual: " + AG.seuDuolingo());
    if (AG.cambio && AG.cambio.resumo()) partes.push(AG.cambio.resumo() + ". Para converter, use essa cotação e diga qual usou.");

    partes.push("Faculdades (id: status; o que enviar feito/total; itens feitos; notas dele):\n" + us.map(function (u) {
      const itens = AG.checklistDe(u);
      const feitos = itens.filter(function (i) { return AG.salvo.ler("checklist", i.id, false); });
      const nota = AG.salvo.ler("notasUni", u.id, "");
      return "  " + u.id + " (" + u.curto + (u.grupo === "common" ? ", nas 20" : ", reserva") + "): " + AG.statusDe(u) +
        "; enviar " + feitos.length + "/" + itens.length +
        (feitos.length ? " [" + feitos.map(function (i) { return i.id.split(":")[1]; }).join(", ") + "]" : "") +
        (nota ? "; notas: " + cortar(nota, 300) : "");
    }).join("\n"));

    const ajustes = [];
    us.forEach(function (u) {
      Object.keys(u.ajustes || {}).forEach(function (k) {
        ajustes.push("  " + u.id + "." + k + " = " + JSON.stringify(u.ajustes[k]));
      });
    });
    if (ajustes.length) partes.push("Ajustes salvos no site (já valem nas telas):\n" + ajustes.join("\n"));

    const extras = us.filter(function (u) { return u.extra; });
    if (extras.length) partes.push("Faculdades adicionadas pelo site: " + extras.map(function (u) { return u.id + " (" + u.nome + ")"; }).join(", "));

    const prazosMudados = AG.modelo.eventos.filter(function (e) { return e.ajustado || e.extra; }).map(function (e) {
      return "  " + e.id + " " + e.data + " " + e.tipo + " " + (e.uni ? e.uni.id : "todas") + ": " + e.texto + (e.extra ? " (adicionado)" : " (ajustado)");
    });
    AG.modelo.eventosOcultos.forEach(function (e) { prazosMudados.push("  " + e.id + " (escondido): " + e.texto); });
    if (prazosMudados.length) partes.push("Prazos adicionados ou ajustados:\n" + prazosMudados.join("\n"));

    const proximos = AG.modelo.eventos.filter(function (e) {
      const d = AG.data.diasAte(e.data);
      return d >= -3 && d <= 30;
    }).map(function (e) {
      return "  " + e.data + " " + e.id + " " + (e.uni ? e.uni.curto : "todas") + " — " + e.tipo + ": " + e.texto +
        (AG.eventoFeito(e) ? " [FEITO]" : "") + " (" + AG.data.faltam(e.data) + ")";
    });
    partes.push("Prazos de 3 dias atrás até 30 dias pra frente:\n" + (proximos.join("\n") || "  nenhum"));

    const feitosOutros = Object.keys(AG.salvo.grupo("prazosFeitos"));
    if (feitosOutros.length) partes.push("Prazos marcados como feitos: " + feitosOutros.join(", "));

    const ca = AG.commonApp.ler();
    if (ca) {
      partes.push("Lista do Common App (colada em " + (ca.atualizadoEm || "?").slice(0, 10) + ", " + ca.itens.length + " de 20):\n" +
        ca.itens.map(function (it) {
          return "  " + it.id + ": " + it.plano + (it.situacao ? ", " + it.situacao : "");
        }).join("\n") +
        ((ca.naoReconhecidas || []).length ? "\n  Nomes que o site não reconheceu: " + ca.naoReconhecidas.join("; ") : ""));
      partes.push("Conferência automática do site:\n" + AG.commonApp.conferir().map(function (a) { return "  [" + a.nivel + "] " + a.texto; }).join("\n"));
    } else {
      partes.push("Lista do Common App: ainda não foi colada no site (tela Meu Common App).");
    }

    const tarefas = AG.salvo.ler("tarefas", "lista", []);
    partes.push("Tarefas (nº. [x] feita):\n" + (tarefas.map(function (t, i) { return "  " + (i + 1) + ". [" + (t.feito ? "x" : " ") + "] " + t.texto; }).join("\n") || "  nenhuma"));

    const notas = AG.salvo.ler("anotacoes", "lista", []);
    if (notas.length) partes.push("Anotações livres:\n" + notas.map(function (n) { return "  " + (n.titulo || "sem título") + ": " + cortar(n.texto, 400); }).join("\n"));

    const docs = Object.keys(AG.salvo.grupo("docs"));
    partes.push("Documentos marcados como prontos: " + (docs.join(", ") || "nenhum"));

    return "<estado_do_site>\n" + partes.join("\n\n") + "\n</estado_do_site>";
  }

  // ---------------------------------------------------------------
  // Ferramentas
  // ---------------------------------------------------------------
  const TIPOS = Object.keys(AG.TIPOS_PRAZO);
  const DATA = "^\\d{4}-\\d{2}-\\d{2}$";

  function ferramenta(nome, descricao, propriedades, obrigatorios) {
    return {
      name: nome,
      description: descricao,
      eager_input_streaming: true,
      input_schema: { type: "object", properties: propriedades, required: obrigatorios || [], additionalProperties: false },
    };
  }
  const idUni = { type: "string", description: "Id da faculdade (ex.: grinnell)" };

  const DEFINICOES = [
    ferramenta("mudar_status", "Muda o status da inscrição de uma faculdade no site.",
      { universidade_id: idUni, status: { type: "string", enum: AG.STATUS } }, ["universidade_id", "status"]),
    ferramenta("marcar_item_enviar", "Marca ou desmarca um item do “o que enviar” de uma faculdade (ex.: grinnell:app).",
      { item_id: { type: "string" }, feito: { type: "boolean" } }, ["item_id", "feito"]),
    ferramenta("marcar_prazo_feito", "Marca ou desmarca um prazo como feito (ele sai do painel).",
      { prazo_id: { type: "string" }, feito: { type: "boolean" } }, ["prazo_id", "feito"]),
    ferramenta("adicionar_prazo", "Adiciona um prazo com data a uma faculdade, ou para todas (sem universidade_id).",
      {
        universidade_id: { type: "string", description: "Id da faculdade; deixe vazio para um prazo que vale para todas" },
        data: { type: "string", pattern: DATA, description: "AAAA-MM-DD" },
        tipo: { type: "string", enum: TIPOS },
        texto: { type: "string" },
        aproximado: { type: "boolean" },
      }, ["data", "tipo", "texto"]),
    ferramenta("editar_prazo", "Muda a data, o texto ou o tipo de um prazo que já existe, ou esconde o prazo (esconder: true). Use quando um prazo mudou.",
      {
        prazo_id: { type: "string" },
        data: { type: "string", pattern: DATA },
        texto: { type: "string" },
        tipo: { type: "string", enum: TIPOS },
        aproximado: { type: "boolean" },
        esconder: { type: "boolean" },
      }, ["prazo_id"]),
    ferramenta("atualizar_universidade", "Muda uma informação de uma faculdade no site. Valor vazio volta ao que a planilha diz. Para grupo, use common (nas 20 do Common App) ou reserva. Para plano (o plano que ele escolheu), use um de: " + AG.PLANOS.slice(0, 6).join(", ") + ".",
      { universidade_id: idUni, campo: { type: "string", enum: Object.keys(AG.CAMPOS_AJUSTAVEIS) }, valor: { type: "string" } },
      ["universidade_id", "campo", "valor"]),
    ferramenta("atualizar_ingles", "Muda o que a faculdade pede de inglês (regra, nota mínima do Duolingo e explicação).",
      {
        universidade_id: idUni,
        regra: { type: "string", enum: ["obrigatorio", "opcional", "incentivado"] },
        nota_minima: { type: "integer", description: "Nota do Duolingo; 0 se não há nota publicada" },
        texto: { type: "string" },
      }, ["universidade_id", "regra"]),
    ferramenta("escrever_nota_universidade", "Escreve nas notas do Gustavo sobre uma faculdade (acrescenta no fim ou substitui).",
      { universidade_id: idUni, texto: { type: "string" }, modo: { type: "string", enum: ["acrescentar", "substituir"] } },
      ["universidade_id", "texto", "modo"]),
    ferramenta("adicionar_universidade", "Adiciona uma faculdade nova à lista do site (fica no fim da lista).",
      {
        nome: { type: "string", description: "Nome oficial em inglês, como no Common App" },
        curto: { type: "string" },
        grupo: { type: "string", enum: ["common", "reserva"] },
        cidade: { type: "string" },
        prazo_texto: { type: "string", description: "Ex.: 15/jan (Regular Decision)" },
        chance: { type: "string" },
        custo: { type: "string" },
        observacao: { type: "string", description: "O que falta ou por que entrou" },
      }, ["nome", "grupo"]),
    ferramenta("remover_universidade_adicionada", "Remove uma faculdade que foi adicionada pelo site (as da planilha não podem ser removidas: mude o status para Desisti).",
      { universidade_id: idUni }, ["universidade_id"]),
    ferramenta("registrar_common_app", "Salva no site a lista do Common App do Gustavo. Use quando ele colar o texto da página My Colleges ou disser o que mudou lá. Com substituir_lista, a lista salva vira exatamente essa; sem, só atualiza ou acrescenta estas.",
      {
        itens: {
          type: "array",
          items: {
            type: "object",
            properties: {
              universidade_id: idUni,
              plano: { type: "string", enum: AG.PLANOS },
              situacao: { type: "string", description: "enviada, em andamento, não começada ou vazio" },
            },
            required: ["universidade_id", "plano"],
            additionalProperties: false,
          },
        },
        remover: { type: "array", items: { type: "string" }, description: "Ids para tirar da lista salva" },
        substituir_lista: { type: "boolean" },
      }, ["itens"]),
    ferramenta("adicionar_tarefa", "Adiciona uma tarefa à lista do painel.", { texto: { type: "string" } }, ["texto"]),
    ferramenta("marcar_tarefa", "Marca ou desmarca uma tarefa pelo número dela na lista (começa em 1).",
      { numero: { type: "integer" }, feita: { type: "boolean" } }, ["numero", "feita"]),
    ferramenta("criar_anotacao", "Cria uma anotação livre (tela Anotações).", { titulo: { type: "string" }, texto: { type: "string" } }, ["titulo", "texto"]),
    ferramenta("marcar_documento", "Marca ou desmarca um documento da lista-mestra (tela Documentos).",
      { documento_id: { type: "string" }, feito: { type: "boolean" } }, ["documento_id", "feito"]),
    ferramenta("atualizar_duolingo", "Salva a nota nova do Duolingo do Gustavo (todas as comparações se atualizam).",
      { nota: { type: "integer" } }, ["nota"]),
    ferramenta("ler_planilha", "Lê uma aba inteira da planilha de pesquisa (ou só as linhas com um termo). Só leitura.",
      { aba: { type: "string", enum: AG.modelo.planilha.ordem }, busca: { type: "string" } }, ["aba"]),
    ferramenta("abrir_tela", "Abre uma tela do site para o Gustavo ver (ex.: prazos, commonapp, universidade/grinnell).",
      { rota: { type: "string" } }, ["rota"]),
  ];

  // Validação simples do que o Claude mandou (os tipos e os obrigatórios)
  function validar(esquema, valor, caminho) {
    caminho = caminho || "entrada";
    if (esquema.type === "object") {
      if (!valor || typeof valor !== "object" || Array.isArray(valor)) return caminho + " deveria ser um objeto";
      for (const r of esquema.required || []) {
        if (!(r in valor)) return "falta " + caminho + "." + r;
      }
      for (const k of Object.keys(valor)) {
        if (!esquema.properties[k]) return caminho + "." + k + " não existe";
        const erro = validar(esquema.properties[k], valor[k], caminho + "." + k);
        if (erro) return erro;
      }
      return null;
    }
    if (esquema.type === "array") {
      if (!Array.isArray(valor)) return caminho + " deveria ser uma lista";
      for (let i = 0; i < valor.length; i++) {
        const erro = validar(esquema.items, valor[i], caminho + "[" + i + "]");
        if (erro) return erro;
      }
      return null;
    }
    if (esquema.type === "string" && typeof valor !== "string") return caminho + " deveria ser texto";
    if (esquema.type === "boolean" && typeof valor !== "boolean") return caminho + " deveria ser true/false";
    if (esquema.type === "integer" && !Number.isInteger(valor)) return caminho + " deveria ser um número inteiro";
    if (esquema.enum && esquema.enum.indexOf(valor) === -1) return caminho + " precisa ser um de: " + esquema.enum.join(", ");
    if (esquema.pattern && !new RegExp(esquema.pattern).test(valor)) return caminho + " fora do formato " + esquema.pattern;
    return null;
  }

  // ---------- O que cada ferramenta faz ----------
  function uni(id) {
    const u = AG.modelo.porId[id];
    if (!u) throw new Error("Não existe faculdade com id “" + id + "”. Ids válidos: " + Object.keys(AG.modelo.porId).join(", "));
    return u;
  }
  function evento(id) {
    const e = AG.modelo.eventos.concat(AG.modelo.eventosOcultos).filter(function (x) { return x.id === id; })[0];
    if (!e) throw new Error("Não existe prazo com id “" + id + "”.");
    return e;
  }
  function dataValida(iso) {
    const d = new Date(iso + "T12:00:00");
    if (isNaN(d) || d.toISOString().slice(0, 10) !== iso) throw new Error("Data inválida: " + iso);
  }
  function ajustar(grupo, id, mudancas) {
    const atual = Object.assign({}, AG.salvo.ler(grupo, id, {}) || {});
    Object.keys(mudancas).forEach(function (k) {
      if (mudancas[k] === undefined) delete atual[k];
      else atual[k] = mudancas[k];
    });
    AG.salvo.escrever(grupo, id, Object.keys(atual).length ? atual : null);
  }

  const ACOES = {
    mudar_status: function (e) {
      const u = uni(e.universidade_id);
      AG.salvo.escrever("status", u.id, e.status === u.statusPlanilha ? null : e.status);
      return { texto: "Status da " + u.nome + " agora é " + e.status + ".", acao: "Status da " + u.curto + ": " + e.status };
    },
    marcar_item_enviar: function (e) {
      const u = uni(String(e.item_id).split(":")[0]);
      const item = AG.checklistDe(u).filter(function (i) { return i.id === e.item_id; })[0];
      if (!item) throw new Error("Item “" + e.item_id + "” não existe. Itens da " + u.curto + ": " + AG.checklistDe(u).map(function (i) { return i.id; }).join(", "));
      AG.salvo.escrever("checklist", item.id, e.feito ? true : null);
      return { texto: "Item " + item.id + " " + (e.feito ? "marcado" : "desmarcado") + ".", acao: u.curto + ": " + (e.feito ? "✓ " : "desmarcado: ") + item.texto };
    },
    marcar_prazo_feito: function (e) {
      const ev = evento(e.prazo_id);
      AG.salvo.escrever("prazosFeitos", ev.id, e.feito ? true : null);
      return { texto: "Prazo " + ev.id + (e.feito ? " marcado como feito." : " desmarcado."), acao: (e.feito ? "Prazo feito: " : "Prazo reaberto: ") + (ev.uni ? ev.uni.curto + ", " : "") + ev.texto };
    },
    adicionar_prazo: function (e) {
      dataValida(e.data);
      const u = e.universidade_id ? uni(e.universidade_id) : null;
      const lista = AG.salvo.ler("extras", "prazos", []).slice();
      const id = "extra:" + Date.now().toString(36) + lista.length;
      lista.push({ id: id, uniId: u ? u.id : null, data: e.data, tipo: e.tipo, texto: e.texto, aprox: !!e.aproximado });
      AG.salvo.escrever("extras", "prazos", lista);
      return { texto: "Prazo criado com id " + id + ".", acao: "Prazo novo: " + (u ? u.curto + ", " : "") + AG.data.curta(e.data) + " — " + e.texto };
    },
    editar_prazo: function (e) {
      const ev = evento(e.prazo_id);
      if (e.data) dataValida(e.data);
      if (ev.extra) {
        const lista = AG.salvo.ler("extras", "prazos", []).slice();
        const p = lista.filter(function (x) { return x.id === ev.id; })[0];
        if (e.esconder) lista.splice(lista.indexOf(p), 1);
        else {
          if (e.data) p.data = e.data;
          if (e.texto) p.texto = e.texto;
          if (e.tipo) p.tipo = e.tipo;
          if ("aproximado" in e) p.aprox = !!e.aproximado;
        }
        AG.salvo.escrever("extras", "prazos", lista.length ? lista : null);
      } else {
        // Só mexe no que veio; o resto dos ajustes anteriores continua
        const mud = {};
        if (e.data) mud.data = e.data;
        if (e.texto) mud.texto = e.texto;
        if (e.tipo) mud.tipo = e.tipo;
        if ("aproximado" in e) mud.aprox = !!e.aproximado;
        if ("esconder" in e) mud.oculto = e.esconder ? true : undefined;
        ajustar("ajustesPrazo", ev.id, mud);
      }
      const quem = ev.uni ? ev.uni.curto + ", " : "";
      if (e.esconder) return { texto: "Prazo " + ev.id + " escondido.", acao: "Prazo escondido: " + quem + ev.texto };
      return { texto: "Prazo " + ev.id + " atualizado.", acao: "Prazo mudou: " + quem + (e.data ? AG.data.curta(e.data) + " — " : "") + (e.texto || ev.texto) };
    },
    atualizar_universidade: function (e) {
      const u = uni(e.universidade_id);
      let valor = e.valor;
      if (e.campo === "grupo" && valor && valor !== "common" && valor !== "reserva") throw new Error("Grupo precisa ser common ou reserva.");
      if (e.campo === "prioridade" && valor && !(Number(valor) > 0)) throw new Error("Prioridade precisa ser um número.");
      if (u.extra) {
        const lista = AG.salvo.ler("extras", "universidades", []).slice();
        const x = lista.filter(function (y) { return y.id === u.id; })[0];
        x.campos = Object.assign({}, x.campos);
        if (valor === "") delete x.campos[e.campo]; else x.campos[e.campo] = valor;
        if (e.campo === "nome" && valor) x.nome = valor;
        if (e.campo === "curto" && valor) x.curto = valor;
        AG.salvo.escrever("extras", "universidades", lista);
      } else {
        const mud = {};
        mud[e.campo] = valor === "" ? undefined : valor;
        ajustar("ajustesUni", u.id, mud);
      }
      const rotulo = AG.CAMPOS_AJUSTAVEIS[e.campo];
      return { texto: u.nome + ": " + e.campo + (valor === "" ? " voltou ao original." : " = " + valor),
        acao: u.curto + ": " + rotulo.toLowerCase() + (valor === "" ? " voltou ao original" : " → " + cortar(valor, 80)) };
    },
    atualizar_ingles: function (e) {
      const u = uni(e.universidade_id);
      const mud = { inglesRegra: e.regra };
      if ("nota_minima" in e) mud.inglesNota = e.nota_minima > 0 ? e.nota_minima : null;
      if ("texto" in e) mud.inglesTexto = e.texto;
      ajustar("ajustesUni", u.id, mud);
      return { texto: "Inglês da " + u.nome + " atualizado.", acao: u.curto + ": inglês " + e.regra + (e.nota_minima ? ", Duolingo " + e.nota_minima : "") };
    },
    escrever_nota_universidade: function (e) {
      const u = uni(e.universidade_id);
      const atual = AG.salvo.ler("notasUni", u.id, "");
      const novo = e.modo === "substituir" || !atual ? e.texto : atual.replace(/\s+$/, "") + "\n" + e.texto;
      AG.salvo.escrever("notasUni", u.id, novo);
      return { texto: "Notas da " + u.nome + " salvas.", acao: "Nota na " + u.curto + ": " + cortar(e.texto, 80) };
    },
    adicionar_universidade: function (e) {
      const existente = AG.modelo.universidades.filter(function (u) { return AG.chaveNome(u.nome) === AG.chaveNome(e.nome); })[0];
      if (existente) throw new Error("A " + existente.nome + " já está na lista (id " + existente.id + "). Use atualizar_universidade.");
      const id = AG.novoIdUniversidade(e.nome);
      const campos = { grupo: e.grupo };
      if (e.cidade) campos.cidade = e.cidade;
      if (e.prazo_texto) campos.prazoTexto = e.prazo_texto;
      if (e.chance) campos.chance = e.chance;
      if (e.custo) campos.custo = e.custo;
      if (e.observacao) campos.anotacao = e.observacao;
      const lista = AG.salvo.ler("extras", "universidades", []).slice();
      lista.push({ id: id, nome: e.nome, curto: e.curto || e.nome.replace(/\b(University|College)\b( of)?/g, "").trim(), campos: campos, adicionadaEm: AG.HOJE.toISOString().slice(0, 10) });
      AG.salvo.escrever("extras", "universidades", lista);
      return { texto: e.nome + " adicionada com id " + id + ". Use adicionar_prazo para colocar os prazos com data.", acao: "Faculdade nova: " + e.nome + (e.grupo === "common" ? " (nas 20)" : " (reserva)") };
    },
    remover_universidade_adicionada: function (e) {
      const u = uni(e.universidade_id);
      if (!u.extra) throw new Error(u.nome + " vem da planilha e não pode ser removida. Mude o status para Desisti.");
      AG.salvo.escrever("extras", "universidades", AG.salvo.ler("extras", "universidades", []).filter(function (x) { return x.id !== u.id; }));
      return { texto: u.nome + " removida.", acao: "Faculdade removida: " + u.nome };
    },
    registrar_common_app: function (e) {
      e.itens.forEach(function (it) { uni(it.universidade_id); });
      let dados = AG.commonApp.ler() || { fonte: "chat", itens: [], naoReconhecidas: [] };
      if (e.substituir_lista) dados = { fonte: "chat", itens: [], naoReconhecidas: [] };
      e.itens.forEach(function (it) {
        const atual = dados.itens.filter(function (x) { return x.id === it.universidade_id; })[0];
        if (atual) { atual.plano = it.plano; if (it.situacao !== undefined) atual.situacao = it.situacao; }
        else dados.itens.push({ id: it.universidade_id, plano: it.plano, situacao: it.situacao || "" });
      });
      (e.remover || []).forEach(function (id) {
        dados.itens = dados.itens.filter(function (x) { return x.id !== id; });
      });
      AG.commonApp.gravar(dados);
      const conf = AG.commonApp.conferir().map(function (a) { return "[" + a.nivel + "] " + a.texto; }).join("\n");
      return { texto: "Lista do Common App salva (" + dados.itens.length + " faculdades). Conferência do site agora:\n" + conf,
        acao: "Lista do Common App salva: " + dados.itens.length + " faculdades" };
    },
    adicionar_tarefa: function (e) {
      const lista = AG.salvo.ler("tarefas", "lista", []).slice();
      lista.push({ texto: e.texto, feito: false });
      AG.salvo.escrever("tarefas", "lista", lista);
      return { texto: "Tarefa nº " + lista.length + " criada.", acao: "Tarefa nova: " + e.texto };
    },
    marcar_tarefa: function (e) {
      const lista = AG.salvo.ler("tarefas", "lista", []).slice();
      const t = lista[e.numero - 1];
      if (!t) throw new Error("Não existe a tarefa nº " + e.numero + " (há " + lista.length + ").");
      lista[e.numero - 1] = Object.assign({}, t, { feito: e.feita });
      AG.salvo.escrever("tarefas", "lista", lista);
      return { texto: "Tarefa " + e.numero + (e.feita ? " feita." : " reaberta."), acao: (e.feita ? "Tarefa feita: " : "Tarefa reaberta: ") + t.texto };
    },
    criar_anotacao: function (e) {
      const lista = AG.salvo.ler("anotacoes", "lista", []).slice();
      lista.push({ id: "n" + Date.now(), titulo: e.titulo, texto: e.texto, atualizada: Date.now() });
      AG.salvo.escrever("anotacoes", "lista", lista);
      return { texto: "Anotação criada.", acao: "Anotação nova: " + e.titulo };
    },
    marcar_documento: function (e) {
      const item = (window.DOCUMENTOS || []).reduce(function (acc, g) { return acc.concat(g.itens); }, [])
        .filter(function (i) { return i.id === e.documento_id; })[0];
      if (!item) throw new Error("Documento “" + e.documento_id + "” não existe.");
      AG.salvo.escrever("docs", item.id, e.feito ? true : null);
      return { texto: "Documento " + item.id + (e.feito ? " marcado." : " desmarcado."), acao: (e.feito ? "Documento pronto: " : "Documento desmarcado: ") + item.texto };
    },
    atualizar_duolingo: function (e) {
      if (e.nota < 10 || e.nota > 160) throw new Error("A nota do Duolingo vai de 10 a 160.");
      AG.salvo.escrever("perfil", "duolingo", e.nota);
      return { texto: "Duolingo agora é " + e.nota + ".", acao: "Duolingo: " + e.nota };
    },
    ler_planilha: function (e) {
      const linhas = AG.modelo.planilha.abas[e.aba] || [];
      const termo = AG.semAcento(e.busca || "");
      const texto = linhas
        .filter(function (l) { return l.some(function (v) { return v !== "" && v !== null; }); })
        .filter(function (l, i) { return !termo || i < 3 || l.some(function (v) { return AG.semAcento(v).indexOf(termo) !== -1; }); })
        .map(function (l) { return l.map(function (v) { return v === null ? "" : String(v); }).join(" | ").replace(/( \| )+$/, ""); })
        .join("\n");
      return { texto: texto.length > 60000 ? texto.slice(0, 60000) + "\n[cortado: use busca para ver menos linhas]" : texto || "Nada encontrado.", leitura: true };
    },
    abrir_tela: function (e) {
      const rota = String(e.rota).replace(/^#?\/?/, "");
      const nome = rota.split("/")[0];
      if (!AG.telas[nome]) throw new Error("Tela “" + nome + "” não existe. Telas: " + Object.keys(AG.telas).join(", "));
      if (nome === "universidade") uni(rota.split("/")[1]);
      AG.irPara("#/" + rota);
      return { texto: "Tela " + rota + " aberta.", acao: "Abriu a tela " + rota, leitura: true };
    },
  };

  const PESQUISA_WEB = { type: "web_search_20260318", name: "web_search", max_uses: 5 };

  AG.claudeContexto = { sistema: sistema, estado: estado };
  AG.claudeFerramentas = {
    definicoes: function (comPesquisa) {
      return comPesquisa ? DEFINICOES.concat([PESQUISA_WEB]) : DEFINICOES.slice();
    },
    // Executa uma chamada; devolve { texto, acao?, erro?, mudou }
    executar: function (nome, entrada) {
      const def = DEFINICOES.filter(function (d) { return d.name === nome; })[0];
      if (!def || !ACOES[nome]) return { texto: "Ferramenta desconhecida: " + nome, erro: true };
      const erroValidacao = validar(def.input_schema, entrada);
      if (erroValidacao) return { texto: "INVALID_INPUT: " + erroValidacao, erro: true };
      try {
        const r = ACOES[nome](entrada);
        // Remonta na hora, para a próxima ferramenta da mesma resposta já ver a mudança
        if (!r.leitura) AG.remontarModelo();
        return { texto: r.texto, acao: r.acao, mudou: !r.leitura };
      } catch (err) {
        return { texto: "Erro: " + err.message, erro: true };
      }
    },
  };
})();
