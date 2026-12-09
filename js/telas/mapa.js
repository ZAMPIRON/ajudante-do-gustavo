// =====================================================================
// Tela: Mapa — globo 3D com cada faculdade, os aeroportos e as rotas
// #/mapa ou #/mapa/<id da faculdade> (já abre nela)
// #/mapa/cc-<id> abre numa community college (Plano C, aba 8)
// #/mapa/aeroporto-<IATA> abre num aeroporto
// ---------------------------------------------------------------------
// Usa o MapLibre GL (globo 3D, código aberto), baixado da internet na
// primeira vez que a tela abre. Imagens de satélite: Esri World Imagery.
// Mapa de ruas: Esri World Street Map (os dois sem chave de acesso).
// As posições ficam em dados/mapa.js.
// O mapa é criado uma vez só e reaproveitado quando a tela redesenha
// (assim ele não pisca nem perde o lugar quando algo muda no site).
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;
  const VERSAO = "5.24.1";
  const CDN = "https://unpkg.com/maplibre-gl@" + VERSAO + "/dist/";
  const D = window.MAPA || { universidades: {}, aeroportos: {}, casa: { iata: "GRU", texto: "Casa" } };
  const CALMO = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EUA = [[-125, 24.5], [-66.5, 49.5]];
  const MUNDO = { center: [-62, 12], zoom: 1.45, pitch: 0, bearing: 0 };

  // Tudo o que precisa sobreviver entre um desenho e outro
  const E = {
    raiz: null, partes: {}, map: null, ml: null, pronto: false, erro: "",
    pins: {}, ccPins: {}, aeros: {}, sel: null, filtro: "todas", busca: "", girando: false, raf: 0,
    prefs: null,
  };

  // ---------------------------------------------------------------
  // Carregar o MapLibre (uma vez)
  // ---------------------------------------------------------------
  let carregando = null;
  function carregarMapLibre() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    if (carregando) return carregando;
    carregando = new Promise(function (ok, falhou) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = CDN + "maplibre-gl.css";
      document.head.appendChild(css);
      const s = document.createElement("script");
      s.src = CDN + "maplibre-gl.js";
      s.async = true;
      s.onload = function () { window.maplibregl ? ok(window.maplibregl) : falhou(new Error("a biblioteca não respondeu")); };
      s.onerror = function () { carregando = null; s.remove(); falhou(new Error("sem internet ou o servidor do mapa não respondeu")); };
      document.head.appendChild(s);
    });
    return carregando;
  }

  // ---------------------------------------------------------------
  // Contas: distância e arco da Terra (o caminho mais curto no globo)
  // ---------------------------------------------------------------
  const RAD = Math.PI / 180;
  function km(a, b) {
    const dLat = (b.lat - a.lat) * RAD, dLng = (b.lng - a.lng) * RAD;
    const h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.pow(Math.sin(dLng / 2), 2);
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function arco(a, b, n) {
    const f1 = a.lat * RAD, l1 = a.lng * RAD, f2 = b.lat * RAD, l2 = b.lng * RAD;
    const d = km(a, b) / 6371;
    if (d < 1e-9) return [[a.lng, a.lat], [b.lng, b.lat]];
    const pts = [];
    let antes = null;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2);
      const y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2);
      const z = A * Math.sin(f1) + B * Math.sin(f2);
      let lng = Math.atan2(y, x) / RAD;
      const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD;
      if (antes !== null) { while (lng - antes > 180) lng -= 360; while (lng - antes < -180) lng += 360; }
      antes = lng;
      pts.push([lng, lat]);
    }
    return pts;
  }
  function textoKm(n) {
    return (n < 10 ? n.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : Math.round(n).toLocaleString("pt-BR")) + " km";
  }
  function textoCoord(p) {
    function g(v) { return Math.abs(v).toFixed(4).replace(".", ","); }
    return g(p.lat) + "° " + (p.lat >= 0 ? "N" : "S") + ", " + g(p.lng) + "° " + (p.lng >= 0 ? "L" : "O");
  }
  function linkGoogleEarth(p, distancia) {
    return "https://earth.google.com/web/@" + p.lat + "," + p.lng + ",300a," + (distancia || 1600) + "d,35y,0h,55t,0r";
  }
  function linkGoogleMaps(p) {
    return "https://www.google.com/maps/search/?api=1&query=" + p.lat + "%2C" + p.lng;
  }

  // ---------------------------------------------------------------
  // Dados
  // ---------------------------------------------------------------
  function prefs() {
    if (!E.prefs) E.prefs = Object.assign({ estilo: "satelite", aeroportos: true, rotas: true }, AG.salvo.ler("filtros", "mapa", {}) || {});
    return E.prefs;
  }
  function salvarPrefs() {
    AG.salvo.escrever("filtros", "mapa", { estilo: E.prefs.estilo, aeroportos: E.prefs.aeroportos, rotas: E.prefs.rotas });
  }
  function unis() {
    return AG.modelo.universidades.slice().sort(function (a, b) { return a.prioridade - b.prioridade; });
  }
  function posUni(u) { return D.universidades[u.id] || null; }
  function aeroDe(u) { return u.aeroporto && D.aeroportos[u.aeroporto] ? D.aeroportos[u.aeroporto] : null; }
  function casa() { return D.aeroportos[D.casa.iata]; }

  // Community colleges (Plano C): a posição vem de dados/mapa.js; a ordem,
  // a nota, o custo e a viagem vêm da aba 8 da planilha (pelo nome)
  const CCD = D.community || {};
  function colunaDe(tab, re) {
    return tab ? tab.cabecalho.findIndex(function (c) { return re.test(String(c)); }) : -1;
  }
  function campoDe(tab, linha, re) {
    const i = colunaDe(tab, re);
    return linha && i >= 0 && linha[i] !== null && linha[i] !== undefined ? linha[i] : "";
  }
  function ccInfo(id) {
    const c = CCD[id];
    if (!c) return null;
    const CC = AG.community || {};
    const chave = AG.chaveNome(c.planilha);
    const r = CC.ranking;
    const linha = r ? r.linhas.filter(function (l) { return AG.chaveNome(l[1]) === chave; })[0] : null;
    const vg = CC.viagem && CC.indices && CC.indices.viagem ? CC.indices.viagem[chave] : null;
    return Object.assign({}, c, {
      id: id,
      posicao: linha && Number(linha[0]) ? Number(linha[0]) : null,
      nota: campoDe(r, linha, /^Nota final/i),
      total: Number(campoDe(r, linha, /^Total estimado/i)) || null,
      onde: campoDe(r, linha, /^Onde/i),
      horas: campoDe(CC.viagem, vg, /^Horas de viagem/i),
      escalas: campoDe(CC.viagem, vg, /^Escalas/i),
      passagem: campoDe(CC.viagem, vg, /^Passagem/i),
      doAeroporto: campoDe(CC.viagem, vg, /^Do aeroporto/i),
      isolamento: campoDe(CC.viagem, vg, /^Isolamento/i),
    });
  }
  function ccs() {
    return Object.keys(CCD).map(ccInfo).sort(function (a, b) { return (a.posicao || 99) - (b.posicao || 99); });
  }
  function aerosCC(c) { return (c.aeroportos || []).filter(function (k) { return D.aeroportos[k]; }); }
  function aeroCC(c) { const k = aerosCC(c)[0]; return k ? D.aeroportos[k] : null; }
  function numeroCC(c) { return c.posicao ? String(c.posicao) : "C"; }

  // Aeroportos principais (com rota desde Guarulhos) e todos os que aparecem
  function aeroportosPrincipais() {
    const usados = {};
    unis().forEach(function (u) { if (posUni(u) && aeroDe(u)) usados[u.aeroporto] = true; });
    ccs().forEach(function (c) { const k = aerosCC(c)[0]; if (k) usados[k] = true; });
    delete usados[D.casa.iata];
    return Object.keys(usados);
  }
  function aeroportosUsados() {
    const usados = {};
    aeroportosPrincipais().forEach(function (k) { usados[k] = true; });
    ccs().forEach(function (c) { aerosCC(c).forEach(function (k) { usados[k] = true; }); });
    usados[D.casa.iata] = true;
    return Object.keys(usados).filter(function (k) { return D.aeroportos[k]; });
  }
  function bateBusca(partes) {
    if (!E.busca) return true;
    return AG.semAcento(partes.join(" ")).toLowerCase().indexOf(AG.semAcento(E.busca).toLowerCase()) !== -1;
  }
  function passaFiltro(u) {
    if (E.filtro === "cc") return false;
    if (E.filtro === "common" && u.grupo !== "common") return false;
    if (E.filtro === "reserva" && u.grupo === "common") return false;
    const p = posUni(u);
    return bateBusca([u.nome, u.curto, p ? p.cidade : "", u.aeroporto]);
  }
  function passaFiltroCC(c) {
    if (E.filtro !== "todas" && E.filtro !== "cc") return false;
    return bateBusca([c.planilha, c.curto, c.cidade, "community college plano c"].concat(c.aeroportos || []));
  }
  function proximoPrazo(u) {
    return (u.eventos || []).filter(function (ev) {
      return AG.data.diasAte(ev.data) >= 0 && !AG.eventoFeito(ev);
    })[0] || null;
  }

  // ---------------------------------------------------------------
  // Estrutura da tela (feita uma vez)
  // ---------------------------------------------------------------
  function botaoBarra(texto, rotulo, aoClicar, alternavel) {
    return el("button", { type: "button", class: "mapa-botao", "aria-label": rotulo || null,
      "aria-pressed": alternavel ? "false" : null, onclick: aoClicar }, texto);
  }

  function montarRaiz() {
    const P = E.partes;
    P.canvas = el("div", { class: "mapa-canvas", role: "region", "aria-label": "Globo com as faculdades. Arraste para girar, use a roda do mouse para aproximar." });
    P.carregando = el("div", { class: "mapa-aviso-centro", role: "status" }, "Carregando o globo…");

    P.satelite = botaoBarra("Satélite", null, function () { mudarEstilo("satelite"); }, true);
    P.ruas = botaoBarra("Mapa", null, function () { mudarEstilo("ruas"); }, true);
    P.btnAeros = botaoBarra("✈ Aeroportos", "Mostrar aeroportos", function () { prefs().aeroportos = !prefs().aeroportos; salvarPrefs(); aplicarPrefs(); }, true);
    P.btnRotas = botaoBarra("Rotas", "Mostrar as rotas desde Guarulhos", function () { prefs().rotas = !prefs().rotas; salvarPrefs(); aplicarPrefs(); }, true);
    P.btnGirar = botaoBarra("Girar", "Girar o globo", function () { E.girando ? pararGiro() : comecarGiro(); }, true);

    P.barra = el("div", { class: "mapa-barra", role: "toolbar", "aria-label": "Opções do mapa" },
      el("div", { class: "mapa-segmento", role: "group", "aria-label": "Tipo de imagem" }, P.satelite, P.ruas),
      P.btnAeros, P.btnRotas,
      botaoBarra("Mundo", "Ver o mundo inteiro", function () { pararGiro(); fecharCartao(); voar(MUNDO, 2600); }),
      botaoBarra("EUA", "Ver os Estados Unidos", function () { pararGiro(); enquadrar({ lat: EUA[0][1] + 13, lng: EUA[0][0] + 2 }, { lat: EUA[1][1] - 8, lng: EUA[1][0] - 1 }, { duracao: 2600 }); }),
      P.btnGirar);

    P.legenda = el("div", { class: "mapa-legenda", "aria-label": "Legenda" },
      el("p", null, el("span", { class: "leg-pin leg-common" }), "As 20 do Common App"),
      el("p", null, el("span", { class: "leg-pin leg-reserva" }), "Reservas"),
      el("p", null, el("span", { class: "leg-pin leg-cc" }), "Community colleges (Plano C)"),
      el("p", null, el("span", { class: "leg-aero" }, "✈"), "Aeroporto"),
      el("p", null, el("span", { class: "leg-linha" }), "Linha reta (o voo de verdade faz escala)"));

    P.palco = el("div", { class: "mapa-palco" }, P.canvas, P.barra, P.legenda, P.carregando);
    P.cartao = el("aside", { class: "mapa-cartao", "aria-live": "polite", "aria-label": "Detalhes do lugar escolhido", hidden: true });

    P.busca = el("input", { type: "search", class: "campo-texto mapa-busca", id: "mapa-busca", placeholder: "Nome, cidade ou aeroporto",
      oninput: function () { E.busca = P.busca.value; desenharLista(); aplicarFiltroNosPins(); } });
    P.chips = el("div", { class: "mapa-chips", role: "group", "aria-label": "Quais faculdades mostrar" });
    P.lista = el("ul", { class: "mapa-lista" });
    P.semPosicao = el("p", { class: "mapa-sem-posicao" });

    E.raiz = el("div", { class: "mapa-layout",
      onkeydown: function (e) { if (e.key === "Escape" && E.sel) { fecharCartao(); } } },
      el("div", { class: "mapa-principal" }, P.palco, P.cartao),
      el("div", { class: "mapa-lado" },
        el("label", { for: "mapa-busca", class: "rotulo-campo" }, "Procurar"),
        P.busca, P.chips, P.lista, P.semPosicao));
  }

  // Espaço livre nas bordas ao enquadrar. No computador o cartão fica em
  // cima do globo, à direita: o que importa precisa ficar fora dele.
  function cartaoSobreOMapa() {
    const c = E.partes.cartao;
    return !!c && !c.hidden && getComputedStyle(c).position === "absolute";
  }
  function folga() {
    return { top: 64, bottom: 40, left: 40, right: cartaoSobreOMapa() ? E.partes.cartao.offsetWidth + 34 : 40 };
  }

  // Enquadra dois pontos no globo: centro no meio do arco e zoom calculado
  // pela curvatura da Terra (o fitBounds comum pensa em mapa plano)
  function enquadrar(a, b, opcoes) {
    if (!E.map) return;
    const pal = E.partes.palco, f = folga();
    // Em tela estreita sobra menos lugar para o nome ao lado do pino: mais margem
    const margem = pal.clientWidth < 600 ? 0.7 : 0.86;
    const livre = Math.max(120, Math.min(pal.clientWidth - f.left - f.right, pal.clientHeight - f.top - f.bottom)) * margem;
    const meio = arco(a, b, 2)[1];
    const angulo = Math.max(km(a, b) / 6371, 1e-4);
    const diametro = livre / Math.sin(Math.min(angulo, Math.PI * 0.9) / 2);
    // diâmetro do globo em pixels ≈ 163 × 2^zoom ÷ cos(latitude do centro)
    let zoom = Math.log2(diametro * Math.cos(meio[1] * RAD) / 163);
    zoom = Math.max(1.2, Math.min((opcoes && opcoes.zoomMax) || 12, zoom));
    voar({ center: meio, zoom: zoom, pitch: 0, bearing: 0 }, (opcoes && opcoes.duracao) || 2800);
  }

  // ---------------------------------------------------------------
  // O globo
  // ---------------------------------------------------------------
  function estilo() {
    return {
      version: 8,
      projection: { type: "globe" },
      sources: {
        satelite: {
          type: "raster", tileSize: 256, maxzoom: 19,
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
          attribution: "Satélite © Esri, Maxar, Earthstar Geographics",
        },
        nomes: {
          type: "raster", tileSize: 256, maxzoom: 19,
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"],
        },
        ruas: {
          type: "raster", tileSize: 256, maxzoom: 19,
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"],
          attribution: "Mapa © Esri, HERE, Garmin, OpenStreetMap",
        },
      },
      layers: [
        { id: "satelite", type: "raster", source: "satelite" },
        { id: "nomes", type: "raster", source: "nomes", paint: { "raster-opacity": 0.95 } },
        { id: "ruas", type: "raster", source: "ruas", layout: { visibility: "none" } },
      ],
      sky: {
        "sky-color": "#0b1a33",
        "horizon-color": "#8fb3e8",
        "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0],
      },
    };
  }

  function iniciarMapa(ml) {
    E.ml = ml;
    const inicio = E.sel ? { center: [-62, 12], zoom: 1.45 } : { center: [-30, 4], zoom: 1.15 };
    const map = new ml.Map({
      container: E.partes.canvas,
      style: estilo(),
      center: inicio.center,
      zoom: inicio.zoom,
      minZoom: 0.6,
      maxZoom: 19,
      maxPitch: 75,
      attributionControl: { compact: true, customAttribution: "Posições: Wikidata e OpenStreetMap" },
    });
    E.map = map;
    map.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new ml.FullscreenControl({ container: E.partes.palco }), "top-right");
    if (ml.GlobeControl) map.addControl(new ml.GlobeControl(), "top-right");
    map.addControl(new ml.ScaleControl({ unit: "metric" }), "bottom-right");

    ["mousedown", "touchstart", "wheel"].forEach(function (ev) { map.on(ev, function () { pararGiro(); }); });
    map.on("zoom", atualizarZoom);
    map.on("load", function () {
      if (map.setProjection) map.setProjection({ type: "globe" });
      adicionarCamadas();
      criarPins();
      E.pronto = true;
      E.partes.carregando.hidden = true;
      aplicarPrefs();
      atualizarZoom();
      if (E.sel) {
        selecionar(E.sel, { voar: true });
      } else {
        voar(MUNDO, 3200);
      }
    });
    map.on("error", function (e) { console.warn("mapa:", e && e.error ? e.error.message : e); });
  }

  function adicionarCamadas() {
    const map = E.map;
    const vazio = { type: "FeatureCollection", features: [] };
    map.addSource("rotas", { type: "geojson", data: dadosRotas() });
    map.addSource("acessos", { type: "geojson", data: dadosAcessos() });
    map.addSource("selecao", { type: "geojson", data: vazio });
    map.addLayer({ id: "rotas", type: "line", source: "rotas", layout: { "line-cap": "round" },
      paint: { "line-color": "#ffffff", "line-width": 1.2, "line-dasharray": [2, 2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 1, 0.55, 5, 0.25, 8, 0.1] } });
    map.addLayer({ id: "acessos", type: "line", source: "acessos", minzoom: 5, layout: { "line-cap": "round" },
      paint: { "line-color": "#ffd166", "line-width": 1.6, "line-dasharray": [1.5, 1.5], "line-opacity": 0.8 } });
    map.addLayer({ id: "selecao-brilho", type: "line", source: "selecao", layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#ffc233", "line-width": 9, "line-opacity": 0.25, "line-blur": 4 } });
    map.addLayer({ id: "selecao", type: "line", source: "selecao", filter: ["!=", ["get", "tipo"], "alternativa"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#ffc233", "line-width": ["match", ["get", "tipo"], "acesso", 3.5, 2.6] } });
    // Outro aeroporto possível (community college com duas opções): tracejado
    map.addLayer({ id: "selecao-alternativa", type: "line", source: "selecao", filter: ["==", ["get", "tipo"], "alternativa"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#ffc233", "line-width": 2.2, "line-dasharray": [2, 1.5] } });
  }

  function dadosRotas() {
    const c = casa();
    return { type: "FeatureCollection", features: aeroportosPrincipais().map(function (k) {
      return { type: "Feature", properties: { iata: k }, geometry: { type: "LineString", coordinates: arco(c, D.aeroportos[k], 96) } };
    }) };
  }
  function dadosAcessos() {
    const feats = unis().filter(function (u) { return posUni(u) && aeroDe(u) && passaFiltro(u); }).map(function (u) {
      return { type: "Feature", properties: { id: u.id }, geometry: { type: "LineString", coordinates: arco(posUni(u), aeroDe(u), 24) } };
    });
    ccs().filter(function (c) { return aeroCC(c) && passaFiltroCC(c); }).forEach(function (c) {
      feats.push({ type: "Feature", properties: { id: "cc-" + c.id }, geometry: { type: "LineString", coordinates: arco(c, aeroCC(c), 24) } });
    });
    return { type: "FeatureCollection", features: feats };
  }
  function dadosSelecao() {
    const feats = [];
    if (E.sel && E.sel.tipo === "uni") {
      const u = AG.modelo.porId[E.sel.id];
      const p = u && posUni(u), a = u && aeroDe(u);
      if (p && a) {
        feats.push({ type: "Feature", properties: { tipo: "acesso" }, geometry: { type: "LineString", coordinates: arco(p, a, 24) } });
        feats.push({ type: "Feature", properties: { tipo: "voo" }, geometry: { type: "LineString", coordinates: arco(casa(), a, 128) } });
      }
    } else if (E.sel && E.sel.tipo === "cc") {
      const c = ccInfo(E.sel.id);
      if (c) {
        aerosCC(c).forEach(function (k, i) {
          feats.push({ type: "Feature", properties: { tipo: i === 0 ? "acesso" : "alternativa" }, geometry: { type: "LineString", coordinates: arco(c, D.aeroportos[k], 24) } });
        });
        if (aeroCC(c)) feats.push({ type: "Feature", properties: { tipo: "voo" }, geometry: { type: "LineString", coordinates: arco(casa(), aeroCC(c), 128) } });
      }
    } else if (E.sel && E.sel.tipo === "aero" && E.sel.id !== D.casa.iata) {
      feats.push({ type: "Feature", properties: { tipo: "voo" }, geometry: { type: "LineString", coordinates: arco(casa(), D.aeroportos[E.sel.id], 128) } });
    }
    return { type: "FeatureCollection", features: feats };
  }

  // Pinos: um elemento de tamanho zero no ponto exato; o círculo fica
  // centrado nele e o nome ao lado (assim o ponto não sai do lugar)
  function criarPins() {
    const ml = E.ml;
    unis().forEach(function (u) {
      const p = posUni(u);
      if (!p || E.pins[u.id]) return;
      const botao = el("button", { type: "button", class: "mapa-pin-ponto",
        onclick: function (e) { e.stopPropagation(); pararGiro(); selecionarUni(u.id, { voar: true }); } });
      const nome = el("span", { class: "mapa-pin-nome", "aria-hidden": "true" });
      const raiz = el("div", { class: "mapa-pin" }, botao, nome);
      const marcador = new ml.Marker({ element: raiz, anchor: "center" }).setLngLat([p.lng, p.lat]).addTo(E.map);
      E.pins[u.id] = { raiz: raiz, botao: botao, nome: nome, marcador: marcador };
    });
    ccs().forEach(function (c) {
      if (E.ccPins[c.id]) return;
      const botao = el("button", { type: "button", class: "mapa-pin-ponto",
        onclick: function (e) { e.stopPropagation(); pararGiro(); selecionarCC(c.id, { voar: true }); } });
      const nome = el("span", { class: "mapa-pin-nome", "aria-hidden": "true" });
      const raiz = el("div", { class: "mapa-pin pin-cc" }, botao, nome);
      const marcador = new ml.Marker({ element: raiz, anchor: "center" }).setLngLat([c.lng, c.lat]).addTo(E.map);
      E.ccPins[c.id] = { raiz: raiz, botao: botao, nome: nome, marcador: marcador };
    });
    aeroportosUsados().forEach(function (k) {
      if (E.aeros[k]) return;
      const a = D.aeroportos[k];
      const ehCasa = k === D.casa.iata;
      const botao = el("button", { type: "button", class: "mapa-aero-tag",
        "aria-label": (ehCasa ? "Casa: " : "Aeroporto ") + k + ", " + a.nome,
        onclick: function (e) { e.stopPropagation(); pararGiro(); selecionarAero(k, { voar: true }); } },
        el("span", { class: "mapa-aero-icone", "aria-hidden": "true" }, "✈"), " " + k + (ehCasa ? " · Casa" : ""));
      const raiz = el("div", { class: "mapa-aero" + (ehCasa ? " mapa-casa" : "") }, el("span", { class: "mapa-aero-ponto" }), botao);
      const marcador = new ml.Marker({ element: raiz, anchor: "center" }).setLngLat([a.lng, a.lat]).addTo(E.map);
      E.aeros[k] = { raiz: raiz, marcador: marcador };
    });
    atualizarPins();
  }

  // Textos e cores dos pinos (mudam se a prioridade ou o grupo mudar)
  function atualizarPins() {
    Object.keys(E.pins).forEach(function (id) {
      const u = AG.modelo.porId[id];
      const pin = E.pins[id];
      if (!u) { pin.raiz.hidden = true; return; }
      pin.botao.textContent = u.grupo === "common" ? String(u.prioridade) : "R";
      pin.botao.setAttribute("aria-label", u.nome + (u.grupo === "common" ? ", nº " + u.prioridade + " na sua lista" : ", reserva") + ". Ver no mapa");
      pin.botao.title = u.nome;
      pin.nome.textContent = u.curto;
      pin.raiz.className = "mapa-pin " + (u.grupo === "common" ? "pin-common" : "pin-reserva") +
        (E.sel && E.sel.tipo === "uni" && E.sel.id === id ? " selecionado" : "");
    });
    ccs().forEach(function (c) {
      const pin = E.ccPins[c.id];
      if (!pin) return;
      pin.botao.textContent = numeroCC(c);
      pin.botao.setAttribute("aria-label", c.curto + ", community college" + (c.posicao ? ", nº " + c.posicao + " no Plano C" : "") + ". Ver no mapa");
      pin.botao.title = c.planilha;
      pin.nome.textContent = c.curto;
      pin.raiz.classList.toggle("selecionado", !!(E.sel && E.sel.tipo === "cc" && E.sel.id === c.id));
    });
    const uSel = E.sel && E.sel.tipo === "uni" ? AG.modelo.porId[E.sel.id] : null;
    const cSel = E.sel && E.sel.tipo === "cc" ? CCD[E.sel.id] : null;
    Object.keys(E.aeros).forEach(function (k) {
      E.aeros[k].raiz.classList.toggle("selecionado", !!(E.sel && E.sel.tipo === "aero" && E.sel.id === k));
      E.aeros[k].raiz.classList.toggle("da-escolhida", !!((uSel && uSel.aeroporto === k) || (cSel && cSel.aeroportos.indexOf(k) !== -1)));
    });
    aplicarFiltroNosPins();
  }

  function aplicarFiltroNosPins() {
    unis().forEach(function (u) {
      const pin = E.pins[u.id];
      if (pin) pin.raiz.style.display = passaFiltro(u) ? "" : "none";
    });
    ccs().forEach(function (c) {
      const pin = E.ccPins[c.id];
      if (pin) pin.raiz.style.display = passaFiltroCC(c) ? "" : "none";
    });
    if (E.pronto && E.map.getSource("acessos")) E.map.getSource("acessos").setData(dadosAcessos());
  }

  function atualizarZoom() {
    if (!E.map) return;
    const z = E.map.getZoom();
    const palco = E.partes.palco;
    palco.classList.toggle("z-medio", z >= 3.4);
    palco.classList.toggle("z-perto", z >= 6.2);
  }

  function aplicarPrefs() {
    const pr = prefs();
    const P = E.partes;
    P.satelite.setAttribute("aria-pressed", pr.estilo === "satelite" ? "true" : "false");
    P.ruas.setAttribute("aria-pressed", pr.estilo === "ruas" ? "true" : "false");
    P.btnAeros.setAttribute("aria-pressed", pr.aeroportos ? "true" : "false");
    P.btnRotas.setAttribute("aria-pressed", pr.rotas ? "true" : "false");
    P.btnGirar.setAttribute("aria-pressed", E.girando ? "true" : "false");
    P.palco.classList.toggle("sem-aeroportos", !pr.aeroportos);
    P.palco.classList.toggle("estilo-ruas", pr.estilo === "ruas");
    if (!E.pronto) return;
    const map = E.map;
    const sat = pr.estilo === "satelite";
    map.setLayoutProperty("satelite", "visibility", sat ? "visible" : "none");
    map.setLayoutProperty("nomes", "visibility", sat ? "visible" : "none");
    map.setLayoutProperty("ruas", "visibility", sat ? "none" : "visible");
    map.setPaintProperty("rotas", "line-color", sat ? "#ffffff" : "#1b2f55");
    map.setPaintProperty("acessos", "line-color", sat ? "#ffd166" : "#b06f00");
    map.setLayoutProperty("rotas", "visibility", pr.rotas ? "visible" : "none");
    map.setLayoutProperty("acessos", "visibility", pr.rotas ? "visible" : "none");
  }

  function mudarEstilo(qual) {
    prefs().estilo = qual;
    salvarPrefs();
    aplicarPrefs();
  }

  // Todo movimento passa por aqui, sempre com a folga atual (o MapLibre
  // guarda a folga entre um movimento e outro)
  function voar(destino, duracao) {
    if (!E.map) return;
    E.map.flyTo(Object.assign({ duration: CALMO ? 0 : duracao || 2400, essential: false, padding: folga() }, destino));
  }

  // ---------------------------------------------------------------
  // Girar o globo devagar
  // ---------------------------------------------------------------
  function comecarGiro() {
    if (!E.map) return;
    E.girando = true;
    aplicarPrefs();
    function passo() {
      if (!E.girando) return;
      if (!document.body.contains(E.raiz)) { pararGiro(); return; }
      const c = E.map.getCenter();
      E.map.setCenter([c.lng + 0.08, c.lat]);
      E.raf = requestAnimationFrame(passo);
    }
    if (E.map.getZoom() > 3) {
      E.map.flyTo({ center: E.map.getCenter(), zoom: MUNDO.zoom, pitch: 0, bearing: 0, duration: CALMO ? 0 : 1800 });
      E.map.once("moveend", function () { if (E.girando) passo(); });
    } else {
      passo();
    }
  }
  function pararGiro() {
    if (!E.girando) return;
    E.girando = false;
    cancelAnimationFrame(E.raf);
    aplicarPrefs();
  }

  // ---------------------------------------------------------------
  // Escolher uma faculdade ou um aeroporto
  // ---------------------------------------------------------------
  function mudarEndereco(sufixo) {
    const novo = "#/mapa" + (sufixo ? "/" + encodeURIComponent(sufixo) : "");
    // Troca o endereço sem redesenhar a tela (replaceState não dispara "hashchange")
    if (location.hash !== novo) {
      try { history.replaceState(null, "", location.href.split("#")[0] + novo); } catch (e) { /* sem problema: só o endereço não muda */ }
    }
  }

  function selecionarUni(id, op) {
    const u = AG.modelo.porId[id];
    const p = u && posUni(u);
    if (!p) return;
    E.sel = { tipo: "uni", id: id };
    mudarEndereco(id);
    desenharCartao();
    desenharLista();
    if (!E.pronto) return;
    atualizarPins();
    E.map.getSource("selecao").setData(dadosSelecao());
    if (op && op.voar) {
      const a = aeroDe(u);
      if (a) enquadrar(p, a, { zoomMax: 11.5 });
      else voar({ center: [p.lng, p.lat], zoom: 11, pitch: 0, bearing: 0 });
    }
  }

  function selecionarCC(id, op) {
    const c = ccInfo(id);
    if (!c) return;
    E.sel = { tipo: "cc", id: id };
    mudarEndereco("cc-" + id);
    desenharCartao();
    desenharLista();
    if (!E.pronto) return;
    atualizarPins();
    E.map.getSource("selecao").setData(dadosSelecao());
    if (op && op.voar) {
      // Enquadra o campus e todos os aeroportos dela: usa o par mais distante
      const pts = [c].concat(aerosCC(c).map(function (k) { return D.aeroportos[k]; }));
      let par = null, maior = -1;
      pts.forEach(function (x, i) { pts.slice(i + 1).forEach(function (y) { const d = km(x, y); if (d > maior) { maior = d; par = [x, y]; } }); });
      if (par) enquadrar(par[0], par[1], { zoomMax: 11.5 });
      else voar({ center: [c.lng, c.lat], zoom: 11, pitch: 0, bearing: 0 });
    }
  }

  function selecionar(sel, op) {
    if (sel.tipo === "uni") selecionarUni(sel.id, op);
    else if (sel.tipo === "cc") selecionarCC(sel.id, op);
    else selecionarAero(sel.id, op);
  }

  function selecionarAero(iata, op) {
    const a = D.aeroportos[iata];
    if (!a) return;
    pararGiro();
    E.sel = { tipo: "aero", id: iata };
    mudarEndereco("aeroporto-" + iata);
    desenharCartao();
    desenharLista();
    if (!E.pronto) return;
    atualizarPins();
    E.map.getSource("selecao").setData(dadosSelecao());
    if (op && op.voar) voar({ center: [a.lng, a.lat], zoom: 11.5, pitch: 0, bearing: 0 }, 2600);
  }

  function fecharCartao() {
    E.sel = null;
    mudarEndereco("");
    E.partes.cartao.hidden = true;
    AG.limpar(E.partes.cartao);
    desenharLista();
    if (E.pronto) {
      atualizarPins();
      E.map.getSource("selecao").setData(dadosSelecao());
      E.map.easeTo({ padding: folga(), duration: CALMO ? 0 : 500 }); // o cartão saiu: o centro volta ao meio
    }
  }

  function verCampus(p) {
    pararGiro();
    voar({ center: [p.lng, p.lat], zoom: 16.4, pitch: 62, bearing: -20 }, 4200);
  }
  function verCaminho(a) {
    pararGiro();
    enquadrar(casa(), a, { duracao: 3200 });
  }

  // ---------------------------------------------------------------
  // Cartão com os detalhes
  // ---------------------------------------------------------------
  function fato(rotulo, conteudo) {
    if (conteudo === null || conteudo === undefined || conteudo === "") return null;
    return el("div", { class: "mapa-fato" }, el("dt", null, rotulo), el("dd", null, conteudo));
  }

  function cabecalhoCartao(sobretitulo, titulo, subtitulo) {
    return el("div", { class: "mapa-cartao-topo" },
      el("div", null,
        el("p", { class: "mapa-cartao-sobre" }, sobretitulo),
        el("h2", { class: "mapa-cartao-titulo", tabindex: "-1" }, titulo),
        subtitulo ? el("p", { class: "mapa-cartao-sub" }, subtitulo) : null),
      el("button", { type: "button", class: "mapa-fechar", "aria-label": "Fechar os detalhes", onclick: fecharCartao }, "×"));
  }

  function desenharCartao() {
    const cartao = E.partes.cartao;
    AG.limpar(cartao);
    if (!E.sel) { cartao.hidden = true; return; }
    cartao.hidden = false;
    if (E.sel.tipo === "uni") cartaoUni(cartao, AG.modelo.porId[E.sel.id]);
    else if (E.sel.tipo === "cc") cartaoCC(cartao, ccInfo(E.sel.id));
    else cartaoAero(cartao, E.sel.id);
  }

  // Campo da planilha que ainda diz "Confirmar" não é informação: some
  function daPlanilha(v) {
    const s = String(v || "").trim();
    return s && !/^confirmar/i.test(s) ? s : "";
  }

  function cartaoUni(cartao, u) {
    if (!u) { cartao.hidden = true; return; }
    const p = posUni(u), a = aeroDe(u), c = casa();
    const prazo = proximoPrazo(u);
    const tempoAero = daPlanilha(u.aeroportoNome), voos = daPlanilha(u.voos), viagem = daPlanilha(u.viagem);
    cartao.appendChild(cabecalhoCartao(
      u.grupo === "common" ? "Nº " + u.prioridade + " na sua lista" : "Reserva (fora das 20)",
      u.nome, p.cidade));
    cartao.appendChild(el("p", { class: "mapa-cartao-status" }, AG.chipStatus(AG.statusDe(u))));
    cartao.appendChild(el("dl", { class: "mapa-fatos" },
      fato("Próximo prazo", prazo ? [AG.data.curta(prazo.data) + ": " + prazo.texto + " ", AG.chipPrazo(prazo.data)] : "Nenhum prazo pela frente"),
      a ? fato("Aeroporto mais perto", [
        el("button", { type: "button", class: "mapa-link", onclick: function () { selecionarAero(u.aeroporto, { voar: true }); } }, u.aeroporto + " · " + a.nome),
        el("br"), "A " + textoKm(km(p, a)) + " do campus em linha reta" + (tempoAero ? " (planilha: " + tempoAero + ")" : "") + "."]) : null,
      a ? fato("Desde Guarulhos", [
        textoKm(km(c, a)) + " em linha reta até " + u.aeroporto + ".",
        voos ? [el("br"), voos.replace(/\.$/, "") + "."] : null,
        viagem ? [el("br"), "Porta a porta: " + viagem.replace(/\.$/, "") + "."] : null]) : null,
      fato("Coordenadas", textoCoord(p))));
    cartao.appendChild(el("div", { class: "mapa-acoes" },
      el("button", { type: "button", class: "botao", onclick: function () { verCampus(p); } }, "Ver o campus de perto (3D)"),
      a ? el("button", { type: "button", class: "botao botao-secundario", onclick: function () { verCaminho(a); } }, "Caminho desde Guarulhos") : null,
      el("a", { class: "botao botao-secundario", href: "#/universidade/" + u.id }, "Página da faculdade")));
    cartao.appendChild(el("p", { class: "mapa-externos" },
      el("a", { href: linkGoogleEarth(p, 1400), target: "_blank", rel: "noopener" }, "Abrir no Google Earth"), " · ",
      el("a", { href: linkGoogleMaps(p), target: "_blank", rel: "noopener" }, "Google Maps")));
  }

  function cartaoCC(cartao, c) {
    if (!c) { cartao.hidden = true; return; }
    const ks = aerosCC(c), a = aeroCC(c);
    const escalas = c.escalas === "" ? "" : typeof c.escalas === "number" ? (c.escalas === 0 ? "voo direto" : c.escalas + (c.escalas === 1 ? " escala" : " escalas")) : String(c.escalas);
    const viagem = [c.horas ? String(c.horas) + " de viagem" : "", escalas, c.passagem ? "passagem ida e volta R$ " + c.passagem : ""].filter(Boolean).join(", ");
    cartao.appendChild(cabecalhoCartao(
      "Community college" + (c.posicao ? " · nº " + c.posicao + " no Plano C" : ""), c.planilha, c.cidade));
    cartao.appendChild(el("dl", { class: "mapa-fatos" },
      c.campus ? fato("Campus", c.campus + ".") : null,
      c.nota !== "" || c.total ? fato("Na planilha", [
        c.nota !== "" ? "Nota " + AG.formatarValor(c.nota) + " de 10" : "",
        c.nota !== "" && c.total ? " · " : "",
        c.total ? AG.dolares(c.total) + " por ano (tudo)" : ""]) : null,
      ks.length ? fato(ks.length > 1 ? "Aeroportos" : "Aeroporto mais perto", el("ul", { class: "mapa-quem mapa-quem-longo" }, ks.map(function (k, i) {
        return el("li", null, el("button", { type: "button", class: "mapa-link", onclick: function () { selecionarAero(k, { voar: true }); } }, k + " · " + D.aeroportos[k].nome),
          textoKm(km(c, D.aeroportos[k])) + " do campus em linha reta" + (ks.length > 1 ? (i === 0 ? " (o principal na planilha)" : " (outra opção)") : "") + ".");
      }))) : null,
      c.doAeroporto ? fato("Do aeroporto até a faculdade", String(c.doAeroporto) + " (planilha).") : null,
      a ? fato("Desde Guarulhos", [
        textoKm(km(casa(), a)) + " em linha reta até " + ks[0] + ".",
        viagem ? [el("br"), viagem.charAt(0).toUpperCase() + viagem.slice(1) + " (planilha)."] : null]) : null,
      c.isolamento ? fato("Isolamento", String(c.isolamento)) : null,
      fato("Coordenadas", textoCoord(c))));
    cartao.appendChild(el("div", { class: "mapa-acoes" },
      el("button", { type: "button", class: "botao", onclick: function () { verCampus(c); } }, "Ver o campus de perto (3D)"),
      a ? el("button", { type: "button", class: "botao botao-secundario", onclick: function () { verCaminho(a); } }, "Caminho desde Guarulhos") : null,
      el("a", { class: "botao botao-secundario", href: "#/community" }, "Ver no Plano C")));
    cartao.appendChild(el("p", { class: "mapa-externos" },
      el("a", { href: linkGoogleEarth(c, 1400), target: "_blank", rel: "noopener" }, "Abrir no Google Earth"), " · ",
      el("a", { href: linkGoogleMaps(c), target: "_blank", rel: "noopener" }, "Google Maps")));
  }

  function cartaoAero(cartao, iata) {
    const a = D.aeroportos[iata];
    const ehCasa = iata === D.casa.iata;
    const quem = unis().filter(function (u) { return u.aeroporto === iata && posUni(u); })
      .map(function (u) { return { u: u, d: km(posUni(u), a) }; })
      .sort(function (x, y) { return x.d - y.d; });
    const quemCC = ccs().filter(function (c) { return aerosCC(c).indexOf(iata) !== -1; })
      .map(function (c) { return { c: c, d: km(c, a), principal: aerosCC(c)[0] === iata }; })
      .sort(function (x, y) { return x.d - y.d; });
    const outros = aeroportosUsados().filter(function (k) { return k !== iata; }).map(function (k) { return km(a, D.aeroportos[k]); });
    cartao.appendChild(cabecalhoCartao(ehCasa ? "Casa · ponto de partida" : "Aeroporto", iata + " · " + a.nome, a.cidade));
    cartao.appendChild(el("dl", { class: "mapa-fatos" },
      !ehCasa ? fato("Desde Guarulhos", textoKm(km(casa(), a)) + " em linha reta.") : null,
      ehCasa ? fato("Aeroportos no mapa", outros.length + " aeroportos (faculdades e community colleges), de " +
        textoKm(Math.min.apply(null, outros)) + " a " + textoKm(Math.max.apply(null, outros)) + " em linha reta.") : null,
      quem.length ? fato("Faculdades que usam este aeroporto", el("ul", { class: "mapa-quem" }, quem.map(function (x) {
        return el("li", null, el("button", { type: "button", class: "mapa-link", onclick: function () { selecionarUni(x.u.id, { voar: true }); } }, x.u.curto),
          " · " + textoKm(x.d) + " em linha reta");
      }))) : null,
      quemCC.length ? fato("Community colleges", el("ul", { class: "mapa-quem" }, quemCC.map(function (x) {
        return el("li", null, el("button", { type: "button", class: "mapa-link", onclick: function () { selecionarCC(x.c.id, { voar: true }); } }, x.c.curto),
          " · " + textoKm(x.d) + " em linha reta" + (x.principal ? "" : " (outra opção)"));
      }))) : null,
      fato("Coordenadas", textoCoord(a))));
    cartao.appendChild(el("p", { class: "mapa-externos" },
      el("a", { href: linkGoogleEarth(a, 6000), target: "_blank", rel: "noopener" }, "Abrir no Google Earth"), " · ",
      el("a", { href: linkGoogleMaps(a), target: "_blank", rel: "noopener" }, "Google Maps")));
  }

  // ---------------------------------------------------------------
  // Lista ao lado
  // ---------------------------------------------------------------
  function desenharLista() {
    const P = E.partes;
    const todas = unis();
    const comPos = todas.filter(posUni);
    const nCommon = comPos.filter(function (u) { return u.grupo === "common"; }).length;
    const listaCC = ccs();
    AG.limpar(P.chips);
    [["todas", "Todas (" + (comPos.length + listaCC.length) + ")"], ["common", "As 20 (" + nCommon + ")"], ["reserva", "Reservas (" + (comPos.length - nCommon) + ")"],
      ["cc", "Community (" + listaCC.length + ")"]].forEach(function (f) {
      P.chips.appendChild(el("button", { type: "button", class: "filtro" + (E.filtro === f[0] ? " ativo" : ""), "aria-pressed": E.filtro === f[0] ? "true" : "false",
        onclick: function () { E.filtro = f[0]; desenharLista(); aplicarFiltroNosPins(); } }, f[1]));
    });
    AG.limpar(P.lista);
    const visiveis = comPos.filter(passaFiltro);
    const ccVisiveis = listaCC.filter(passaFiltroCC);
    if (!visiveis.length && !ccVisiveis.length) P.lista.appendChild(el("li", { class: "vazio" }, "Nenhuma faculdade com esse nome."));
    visiveis.forEach(function (u) {
      const p = posUni(u);
      const ativo = E.sel && E.sel.tipo === "uni" && E.sel.id === u.id;
      P.lista.appendChild(el("li", null, el("button", { type: "button", class: "mapa-item" + (ativo ? " ativo" : ""), "aria-current": ativo ? "true" : null,
        onclick: function () { pararGiro(); selecionarUni(u.id, { voar: true }); },
        onmouseenter: function () { destacar(E.pins[u.id], true); }, onmouseleave: function () { destacar(E.pins[u.id], false); },
        onfocus: function () { destacar(E.pins[u.id], true); }, onblur: function () { destacar(E.pins[u.id], false); } },
        el("span", { class: "mapa-item-num " + (u.grupo === "common" ? "pin-common" : "pin-reserva") }, u.grupo === "common" ? String(u.prioridade) : "R"),
        el("span", { class: "mapa-item-texto" }, el("strong", null, u.curto), el("small", null, p.cidade)),
        u.aeroporto ? el("span", { class: "mapa-item-aero" }, u.aeroporto) : null)));
    });
    if (ccVisiveis.length) {
      P.lista.appendChild(el("li", { class: "mapa-lista-titulo" }, "Community colleges · Plano C"));
      ccVisiveis.forEach(function (c) {
        const ativo = E.sel && E.sel.tipo === "cc" && E.sel.id === c.id;
        P.lista.appendChild(el("li", null, el("button", { type: "button", class: "mapa-item" + (ativo ? " ativo" : ""), "aria-current": ativo ? "true" : null,
          onclick: function () { pararGiro(); selecionarCC(c.id, { voar: true }); },
          onmouseenter: function () { destacar(E.ccPins[c.id], true); }, onmouseleave: function () { destacar(E.ccPins[c.id], false); },
          onfocus: function () { destacar(E.ccPins[c.id], true); }, onblur: function () { destacar(E.ccPins[c.id], false); } },
          el("span", { class: "mapa-item-num pin-cc", "aria-label": c.posicao ? "nº " + c.posicao + " no Plano C" : null }, numeroCC(c)),
          el("span", { class: "mapa-item-texto" }, el("strong", null, c.curto), el("small", null, c.cidade)),
          aerosCC(c)[0] ? el("span", { class: "mapa-item-aero" }, aerosCC(c)[0]) : null)));
      });
    }
    const sem = todas.filter(function (u) { return !posUni(u); }).map(function (u) { return u.curto; });
    // Community college da aba 8 que ainda não tem posição em dados/mapa.js
    const noMapa = {};
    listaCC.forEach(function (c) { noMapa[AG.chaveNome(c.planilha)] = true; });
    const r = AG.community && AG.community.ranking;
    (r ? r.linhas : []).forEach(function (l) { if (l[1] && !noMapa[AG.chaveNome(l[1])]) sem.push(String(l[1])); });
    P.semPosicao.textContent = sem.length ? "Sem posição no mapa: " + sem.join(", ") + ". Para aparecer, ponha as coordenadas em dados/mapa.js." : "";
  }

  function destacar(pin, sim) {
    if (pin) pin.raiz.classList.toggle("destaque", sim);
  }

  // ---------------------------------------------------------------
  // A tela
  // ---------------------------------------------------------------
  AG.telas.mapa = function (alvo, params) {
    alvo.appendChild(AG.cabecalhoPagina("Mapa",
      "Onde fica cada faculdade e cada community college do Plano C, o aeroporto mais perto e o caminho desde Guarulhos. Arraste para girar o globo, use a roda do mouse (ou dois dedos) para aproximar e o botão direito (ou Ctrl + arrastar) para inclinar."));

    if (!E.raiz) montarRaiz();
    alvo.appendChild(E.raiz);

    // Lugar vindo do endereço: #/mapa/grinnell, #/mapa/cc-foothill ou #/mapa/aeroporto-BDL
    const pedido = params && params[0];
    if (pedido) {
      const aero = /^aeroporto-([A-Z]{3})$/.exec(pedido);
      const cc = /^cc-(\w+)$/.exec(pedido);
      const novo = aero ? { tipo: "aero", id: aero[1] } : cc ? { tipo: "cc", id: cc[1] } : { tipo: "uni", id: pedido };
      if (!E.sel || E.sel.tipo !== novo.tipo || E.sel.id !== novo.id) {
        E.sel = novo;
        if (E.pronto) selecionar(novo, { voar: true });
      }
    }

    desenharLista();
    desenharCartao();
    aplicarPrefs();

    if (E.map) {
      if (E.pronto) { criarPins(); atualizarPins(); E.map.getSource("rotas").setData(dadosRotas()); }
      requestAnimationFrame(function () { E.map.resize(); });
      return;
    }
    if (E.erro) return;
    carregarMapLibre().then(function (ml) {
      try {
        iniciarMapa(ml);
      } catch (e) {
        console.error(e);
        E.erro = "Este navegador não conseguiu desenhar o globo 3D (precisa de WebGL). Tente no Chrome, Edge ou Firefox atualizados.";
        E.partes.carregando.textContent = E.erro;
      }
    }, function (e) {
      E.partes.carregando.textContent = "Não consegui carregar o mapa: " + e.message + ". Confira a internet e abra esta tela de novo.";
    });
  };

  // Para outras telas mostrarem um link "Ver no mapa"
  AG.temNoMapa = function (id) { return !!D.universidades[id]; };
  // Para o Plano C: o id no mapa de uma community college pelo nome da planilha
  AG.ccNoMapa = function (nome) {
    const chave = AG.chaveNome(nome);
    return Object.keys(CCD).filter(function (id) { return AG.chaveNome(CCD[id].planilha) === chave; })[0] || null;
  };
})();
