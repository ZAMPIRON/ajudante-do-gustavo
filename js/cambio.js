// =====================================================================
// cambio.js — cotação do dólar ao vivo e conversor US$ ⇄ R$
// ---------------------------------------------------------------------
// De onde vem a cotação:
//   1. AwesomeAPI (economia.awesomeapi.com.br): dólar comercial e
//      turismo, atualizada a cada poucos minutos, grátis e sem cadastro.
//   2. Se ela falhar, ExchangeRate-API (open.er-api.com): só o comercial,
//      atualizada uma vez por dia.
//   3. Sem internet, usa a última cotação que deu certo (guardada no
//      navegador, fora do backup).
//
// Os três jeitos de pagar em dólar:
//   • comercial: o dólar do jornal (preço de venda)
//   • turismo: o que a casa de câmbio cobra para vender dólar em espécie
//   • cartão: comercial + taxa do banco (spread, você escolhe) + IOF
//
// Para mudar o IOF quando o governo mudar a alíquota, troque IOF_CARTAO.
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  const IOF_CARTAO = 3.5; // % sobre compras com cartão internacional (Decreto 12.499/2025)
  const SPREAD_PADRAO = 4; // % que bancos tradicionais costumam somar ao comercial
  const CHAVE_COTACAO = "ajudante-do-gustavo:cotacao";
  const URL_PRINCIPAL = "https://economia.awesomeapi.com.br/json/last/USD-BRL,USD-BRLT";
  const URL_RESERVA = "https://open.er-api.com/v6/latest/USD";
  const ATUALIZAR_A_CADA = 60 * 1000;

  const MODOS = {
    comercial: { nome: "Comercial", explica: "O dólar do jornal. Serve para ter uma ideia do valor." },
    turismo: { nome: "Turismo", explica: "O que a casa de câmbio cobra para vender dólar em espécie (dinheiro vivo)." },
    cartao: { nome: "Cartão internacional", explica: "O que sai na fatura: dólar comercial + a taxa do banco + IOF de " + String(IOF_CARTAO).replace(".", ",") + "%." },
  };

  // ---------- Números ----------
  // Aceita "1.234,56", "1,234.56", "3.000", "75", "12,5", "US$ 250"...
  function lerNumero(texto) {
    let s = String(texto || "").replace(/[^\d.,]/g, "");
    if (!/\d/.test(s)) return null;
    const ponto = s.lastIndexOf(".");
    const virgula = s.lastIndexOf(",");
    if (ponto !== -1 && virgula !== -1) {
      // O separador que vem por último é o dos centavos
      s = virgula > ponto ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    } else if (virgula !== -1) {
      // "1,234,567" (jeito americano) ou "12,50" (jeito brasileiro)
      s = /^\d{1,3}(,\d{3}){2,}$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
    } else if (ponto !== -1 && /^\d{1,3}(\.\d{3})+$/.test(s)) {
      // "3.000" e "1.234.567" são milhares; "5.5" e "75.00" são decimais
      s = s.replace(/\./g, "");
    }
    const n = parseFloat(s);
    return isFinite(n) ? n : null;
  }

  function dinheiro(n) {
    return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function taxaTexto(n) {
    return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }

  // ---------- Buscar a cotação ----------
  function lerGuardada() {
    try { return JSON.parse(localStorage.getItem(CHAVE_COTACAO) || "null"); } catch (e) { return null; }
  }
  function guardar(c) {
    try { localStorage.setItem(CHAVE_COTACAO, JSON.stringify(c)); } catch (e) { /* navegador sem espaço: segue sem guardar */ }
  }

  function buscarJson(url) {
    const controle = new AbortController();
    const relogio = setTimeout(function () { controle.abort(); }, 8000);
    return fetch(url, { signal: controle.signal, cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .finally(function () { clearTimeout(relogio); });
  }

  function numero(v) {
    const n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : null;
  }

  function daPrincipal(j) {
    const c = j && j.USDBRL;
    const comercial = c && numero(c.ask);
    if (!comercial) throw new Error("resposta sem cotação");
    const t = j.USDBRLT;
    return {
      comercial: comercial,
      turismo: t ? numero(t.ask) : null,
      alta: numero(c.high),
      baixa: numero(c.low),
      variacao: isFinite(parseFloat(c.pctChange)) ? parseFloat(c.pctChange) : null,
      quando: new Date(parseInt(c.timestamp, 10) * 1000).toISOString(),
      fonte: "AwesomeAPI",
    };
  }

  function daReserva(j) {
    const comercial = j && j.rates && numero(j.rates.BRL);
    if (!comercial) throw new Error("resposta sem cotação");
    return {
      comercial: comercial, turismo: null, alta: null, baixa: null, variacao: null,
      quando: new Date(j.time_last_update_unix * 1000).toISOString(),
      fonte: "ExchangeRate-API (atualiza 1 vez por dia)",
    };
  }

  let pedido = null;
  // Devolve { cotacao, erro }: cotacao pode ser a guardada se a busca falhar
  function buscar() {
    if (pedido) return pedido;
    pedido = buscarJson(URL_PRINCIPAL).then(daPrincipal)
      .catch(function () { return buscarJson(URL_RESERVA).then(daReserva); })
      .then(function (c) {
        c.buscadaEm = new Date().toISOString();
        guardar(c);
        return { cotacao: c, erro: null };
      })
      .catch(function (e) {
        return { cotacao: lerGuardada(), erro: e };
      })
      .finally(function () { pedido = null; });
    return pedido;
  }

  // ---------- Preferências (vão no backup, junto com o resto) ----------
  function prefs() {
    return Object.assign({ modo: "comercial", spread: SPREAD_PADRAO, valor: "", lado: "usd" }, AG.salvo.ler("cambio", "preferencias", {}));
  }
  function salvarPrefs(p) {
    AG.salvo.escrever("cambio", "preferencias", p);
  }

  // Quantos reais custa US$ 1 em cada jeito de pagar
  function taxaDo(modo, c, spread) {
    if (!c) return null;
    if (modo === "turismo") return c.turismo;
    if (modo === "cartao") return c.comercial * (1 + (spread || 0) / 100) * (1 + IOF_CARTAO / 100);
    return c.comercial;
  }

  function quandoTexto(iso) {
    const d = new Date(iso);
    const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const hoje = new Date();
    if (d.toDateString() === hoje.toDateString()) return "hoje às " + hora;
    const ontem = new Date(hoje.getTime() - 86400000);
    if (d.toDateString() === ontem.toDateString()) return "ontem às " + hora;
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) + " às " + hora;
  }

  // ---------- O conversor ----------
  AG.conversorDolar = function () {
    const p = prefs();
    let cotacao = lerGuardada();
    let erro = null;
    let carregando = false;

    const valorTopo = el("p", { class: "cambio-taxa", "aria-live": "polite" });
    const infoTopo = el("p", { class: "cambio-info" });
    const botaoAtualizar = el("button", { type: "button", class: "botao botao-secundario cambio-atualizar", onclick: function () { atualizar(); } }, "Atualizar");

    const botoesModo = {};
    const linhaModos = el("div", { class: "cambio-modos", role: "radiogroup", "aria-label": "Qual dólar" });
    Object.keys(MODOS).forEach(function (m) {
      botoesModo[m] = el("button", {
        type: "button", role: "radio", class: "cambio-modo",
        onclick: function () { p.modo = m; salvarPrefs(p); desenhar(); },
      }, MODOS[m].nome);
      linhaModos.appendChild(botoesModo[m]);
    });
    const explicaModo = el("p", { class: "cambio-explica" });

    const campoSpread = el("input", {
      class: "campo-texto campo-curto", type: "text", inputmode: "decimal", id: "cambio-spread",
      value: String(p.spread).replace(".", ","),
      oninput: function () {
        const n = lerNumero(campoSpread.value);
        p.spread = n === null ? 0 : Math.min(n, 30);
        salvarPrefs(p);
        desenhar(true);
      },
    });
    const linhaSpread = el("div", { class: "cambio-spread" },
      el("label", { for: "cambio-spread" }, "Taxa do banco (spread), em %"),
      campoSpread,
      el("span", { class: "cambio-spread-ajuda" }, "Bancos tradicionais costumam cobrar de 4% a 6%. Contas como Wise e Nomad cobram menos: confira no app do seu cartão.")
    );

    const campoUsd = el("input", { class: "campo-texto cambio-campo", type: "text", inputmode: "decimal", id: "cambio-usd", autocomplete: "off", placeholder: "0,00" });
    const campoBrl = el("input", { class: "campo-texto cambio-campo", type: "text", inputmode: "decimal", id: "cambio-brl", autocomplete: "off", placeholder: "0,00" });
    const conta = el("p", { class: "cambio-conta", "aria-live": "polite" });

    function converter() {
      const taxa = taxaDo(p.modo, cotacao, p.spread);
      const origem = p.lado === "brl" ? campoBrl : campoUsd;
      const destino = p.lado === "brl" ? campoUsd : campoBrl;
      const n = lerNumero(origem.value);
      if (!taxa || n === null) {
        destino.value = "";
        conta.textContent = "";
        return;
      }
      if (p.lado === "brl") {
        destino.value = dinheiro(n / taxa);
        conta.textContent = "R$ " + dinheiro(n) + " ÷ " + taxaTexto(taxa) + " = US$ " + dinheiro(n / taxa);
      } else {
        destino.value = dinheiro(n * taxa);
        conta.textContent = "US$ " + dinheiro(n) + " × " + taxaTexto(taxa) + " = R$ " + dinheiro(n * taxa);
      }
    }

    function aoDigitar(lado, campo) {
      return function () {
        p.lado = lado;
        p.valor = campo.value;
        salvarPrefs(p);
        converter();
      };
    }
    campoUsd.addEventListener("input", aoDigitar("usd", campoUsd));
    campoBrl.addEventListener("input", aoDigitar("brl", campoBrl));
    (p.lado === "brl" ? campoBrl : campoUsd).value = p.valor || "";

    const atalhos = el("div", { class: "cambio-atalhos" },
      el("span", { class: "cambio-atalhos-rotulo" }, "Contas rápidas:"),
      [[250, "a mesada do mês"], [3000, "a mesada do ano"], [100, null], [1000, null]].map(function (a) {
        return el("button", {
          type: "button", class: "chat-sugestao",
          onclick: function () {
            campoUsd.value = dinheiro(a[0]);
            p.lado = "usd";
            p.valor = campoUsd.value;
            salvarPrefs(p);
            converter();
          },
        }, "US$ " + a[0].toLocaleString("pt-BR") + (a[1] ? " (" + a[1] + ")" : ""));
      })
    );

    function desenhar(soConta) {
      const taxa = taxaDo(p.modo, cotacao, p.spread);
      Object.keys(botoesModo).forEach(function (m) {
        botoesModo[m].setAttribute("aria-checked", m === p.modo ? "true" : "false");
        botoesModo[m].classList.toggle("ativo", m === p.modo);
        botoesModo[m].disabled = m === "turismo" && cotacao && !cotacao.turismo;
      });
      explicaModo.textContent = MODOS[p.modo].explica +
        (p.modo === "turismo" && cotacao && !cotacao.turismo ? " (Indisponível agora: a fonte reserva só tem o comercial.)" : "");
      linhaSpread.hidden = p.modo !== "cartao";

      AG.limpar(valorTopo);
      if (taxa) {
        valorTopo.appendChild(el("span", { class: "cambio-taxa-um" }, "US$ 1 ="));
        valorTopo.appendChild(el("span", { class: "cambio-taxa-valor" }, "R$ " + taxaTexto(taxa)));
      } else {
        valorTopo.appendChild(el("span", { class: "cambio-taxa-um" }, carregando ? "Buscando a cotação…" : "Sem cotação"));
      }

      if (!soConta) {
        AG.limpar(infoTopo);
        if (cotacao) {
          const partes = ["Dólar comercial R$ " + taxaTexto(cotacao.comercial)];
          if (cotacao.variacao !== null) {
            const sobe = cotacao.variacao > 0;
            partes.push((sobe ? "▲ subiu " : cotacao.variacao < 0 ? "▼ caiu " : "") + Math.abs(cotacao.variacao).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "% hoje");
          }
          if (cotacao.alta && cotacao.baixa) partes.push("hoje entre R$ " + taxaTexto(cotacao.baixa) + " e R$ " + taxaTexto(cotacao.alta));
          partes.push("atualizada " + quandoTexto(cotacao.quando));
          infoTopo.appendChild(document.createTextNode(partes.join(" · ")));
          infoTopo.appendChild(el("span", { class: "cambio-fonte" }, "Fonte: " + cotacao.fonte + "."));
        }
        if (erro) {
          infoTopo.appendChild(el("span", { class: "cambio-erro" },
            cotacao ? " Não consegui atualizar agora (sem internet?). Estou usando a última cotação que deu certo."
              : " Não consegui pegar a cotação (sem internet?). Tente de novo em Atualizar."));
        }
      }
      campoUsd.disabled = campoBrl.disabled = !taxa;
      botaoAtualizar.disabled = carregando;
      botaoAtualizar.textContent = carregando ? "Atualizando…" : "Atualizar";
      converter();
    }

    function atualizar() {
      carregando = true;
      desenhar();
      return buscar().then(function (r) {
        carregando = false;
        erro = r.erro;
        if (r.cotacao) cotacao = r.cotacao;
        if (cotacao && !cotacao.turismo && p.modo === "turismo") p.modo = "comercial";
        desenhar();
      });
    }

    const raiz = el("div", { class: "cambio" },
      el("div", { class: "cambio-topo" },
        el("div", { class: "cambio-topo-texto" }, valorTopo, infoTopo),
        botaoAtualizar),
      linhaModos,
      explicaModo,
      linhaSpread,
      el("div", { class: "cambio-campos" },
        el("div", { class: "cambio-lado" }, el("label", { for: "cambio-usd" }, "Em dólares (US$)"), campoUsd),
        el("span", { class: "cambio-seta", "aria-hidden": "true" }, "⇄"),
        el("div", { class: "cambio-lado" }, el("label", { for: "cambio-brl" }, "Em reais (R$)"), campoBrl)),
      conta,
      atalhos
    );

    desenhar();
    atualizar();
    // Atualiza sozinho a cada minuto enquanto o conversor estiver na tela
    const relogio = setInterval(function () {
      if (!raiz.isConnected) { clearInterval(relogio); return; }
      if (!document.hidden && !carregando) atualizar();
    }, ATUALIZAR_A_CADA);

    return raiz;
  };

  // Para o Claude saber o dólar de agora (sem buscar na internet)
  AG.cambio = {
    IOF_CARTAO: IOF_CARTAO,
    lerNumero: lerNumero,
    buscar: buscar,
    resumo: function () {
      const c = lerGuardada();
      if (!c) return "";
      const p = prefs();
      return "Dólar (" + quandoTexto(c.quando) + "): comercial R$ " + taxaTexto(c.comercial) +
        (c.turismo ? ", turismo R$ " + taxaTexto(c.turismo) : "") +
        ", cartão internacional ≈ R$ " + taxaTexto(taxaDo("cartao", c, p.spread)) +
        " (comercial + spread de " + String(p.spread).replace(".", ",") + "% + IOF " + String(IOF_CARTAO).replace(".", ",") + "%)";
    },
  };
})();
