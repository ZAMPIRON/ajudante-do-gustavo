// =====================================================================
// MAPA — onde fica cada faculdade e cada aeroporto (para a tela "Mapa")
// ---------------------------------------------------------------------
// Coordenadas em graus decimais (lat = norte/sul, lng = leste/oeste).
// Fontes (conferidas em 9/dez/2026):
//   • Universidades: Wikidata (propriedade P625), conferida com o artigo
//     da Wikipédia em inglês de cada uma. As duas fontes concordam com
//     diferença máxima de ~300 m (sempre dentro do campus). A Reed vem do
//     OpenStreetMap, porque as outras fontes só davam 2 casas decimais.
//   • Aeroportos: Wikidata, pelo código IATA (P238).
//   • Community colleges: Wikidata conferido com a Wikipédia. Jamestown,
//     Herkimer, Houston e Austin vêm do OpenStreetMap (na Wikipédia a
//     Jamestown apontava para o campus de Olean e a Herkimer ficava ~1 km
//     fora; Houston e Austin têm vários campi: usei o principal).
// Para uma faculdade nova: copie a linha de uma parecida, troque o id
// (o mesmo de dados/curadoria.js) e as coordenadas. Dica: no Google Maps,
// clique com o botão direito no campus e copie os dois números.
// =====================================================================

window.MAPA = {
  // De onde você sai
  casa: { iata: "GRU", texto: "Casa: Aeroporto de Guarulhos" },

  universidades: {
    soka:       { lat: 33.5550,  lng: -117.7350, cidade: "Aliso Viejo, Califórnia" },
    grinnell:   { lat: 41.75087, lng: -92.71977, cidade: "Grinnell, Iowa" },
    fandm:      { lat: 40.0469,  lng: -76.3206,  cidade: "Lancaster, Pensilvânia" },
    macalester: { lat: 44.93944, lng: -93.16861, cidade: "Saint Paul, Minnesota" },
    oberlin:    { lat: 41.29306, lng: -82.22167, cidade: "Oberlin, Ohio" },
    bowdoin:    { lat: 43.90861, lng: -69.96278, cidade: "Brunswick, Maine" },
    rochester:  { lat: 43.12833, lng: -77.62833, cidade: "Rochester, Nova York" },
    bates:      { lat: 44.10556, lng: -70.20417, cidade: "Lewiston, Maine" },
    brandeis:   { lat: 42.36566, lng: -71.25974, cidade: "Waltham, Massachusetts" },
    union:      { lat: 42.81722, lng: -73.93000, cidade: "Schenectady, Nova York" },
    reed:       { lat: 45.48150, lng: -122.63101, cidade: "Portland, Oregon" },
    kenyon:     { lat: 40.37472, lng: -82.39722, cidade: "Gambier, Ohio" },
    wlu:        { lat: 37.78658, lng: -79.44425, cidade: "Lexington, Virgínia" },
    lehigh:     { lat: 40.60717, lng: -75.37900, cidade: "Bethlehem, Pensilvânia" },
    amherst:    { lat: 42.37083, lng: -72.51694, cidade: "Amherst, Massachusetts" },
    cwru:       { lat: 41.50400, lng: -81.60800, cidade: "Cleveland, Ohio" },
    richmond:   { lat: 37.57750, lng: -77.53778, cidade: "Richmond, Virgínia" },
    williams:   { lat: 42.71250, lng: -73.20500, cidade: "Williamstown, Massachusetts" },
    trinity:    { lat: 41.74740, lng: -72.69001, cidade: "Hartford, Connecticut" },
    davidson:   { lat: 35.49999, lng: -80.84530, cidade: "Davidson, Carolina do Norte" },
    carleton:   { lat: 44.46194, lng: -93.15378, cidade: "Northfield, Minnesota" },
    skidmore:   { lat: 43.09778, lng: -73.78528, cidade: "Saratoga Springs, Nova York" },
    denison:    { lat: 40.07220, lng: -82.52250, cidade: "Granville, Ohio" },
    princeton:  { lat: 40.34528, lng: -74.65611, cidade: "Princeton, Nova Jersey" },
    lynn:       { lat: 26.38500, lng: -80.12240, cidade: "Boca Raton, Flórida" },
    rollins:    { lat: 28.59146, lng: -81.34835, cidade: "Winter Park, Flórida" },
    holycross:  { lat: 42.23917, lng: -71.80833, cidade: "Worcester, Massachusetts" },
    conncoll:   { lat: 41.37843, lng: -72.10467, cidade: "New London, Connecticut" },
    lafayette:  { lat: 40.69861, lng: -75.20806, cidade: "Easton, Pensilvânia" },
    vassar:     { lat: 41.68687, lng: -73.89519, cidade: "Poughkeepsie, Nova York" },
    hamilton:   { lat: 43.05194, lng: -75.40611, cidade: "Clinton, Nova York" },
    colby:      { lat: 44.56417, lng: -69.66306, cidade: "Waterville, Maine" },
    colgate:    { lat: 42.81944, lng: -75.53639, cidade: "Hamilton, Nova York" },
    wooster:    { lat: 40.81170, lng: -81.93550, cidade: "Wooster, Ohio" },
    stolaf:     { lat: 44.45944, lng: -93.18056, cidade: "Northfield, Minnesota" },
  },

  // Plano C (aba 8 da planilha). "planilha" é o nome igual ao da aba 8,
  // para o mapa achar nota, custo e viagem. "aeroportos": o primeiro é o
  // principal (a linha do mapa vai até ele); os outros são alternativas.
  community: {
    jamestown:      { planilha: "Jamestown Community College (SUNY)", curto: "Jamestown", lat: 42.11445, lng: -79.22002, cidade: "Jamestown, Nova York", aeroportos: ["BUF", "ERI"] },
    foothill:       { planilha: "Foothill College", curto: "Foothill", lat: 37.36130, lng: -122.12890, cidade: "Los Altos Hills, Califórnia", aeroportos: ["SJC", "SFO"] },
    hutchinson:     { planilha: "Hutchinson Community College", curto: "Hutchinson", lat: 38.06750, lng: -97.92090, cidade: "Hutchinson, Kansas", aeroportos: ["ICT"] },
    deanza:         { planilha: "De Anza College", curto: "De Anza", lat: 37.31917, lng: -122.04528, cidade: "Cupertino, Califórnia", aeroportos: ["SJC", "SFO"] },
    butler:         { planilha: "Butler Community College", curto: "Butler", lat: 37.80668, lng: -96.88298, cidade: "El Dorado, Kansas", aeroportos: ["ICT"], campus: "Campus principal em El Dorado (também tem campus em Andover)" },
    cowley:         { planilha: "Cowley College", curto: "Cowley", lat: 37.06083, lng: -97.04250, cidade: "Arkansas City, Kansas", aeroportos: ["ICT"] },
    seward:         { planilha: "Seward County Community College", curto: "Seward", lat: 37.05972, lng: -100.91806, cidade: "Liberal, Kansas", aeroportos: ["GCK", "AMA"] },
    herkimer:       { planilha: "Herkimer County Community College (SUNY)", curto: "Herkimer", lat: 43.03356, lng: -75.00759, cidade: "Herkimer, Nova York", aeroportos: ["SYR", "ALB"] },
    houston:        { planilha: "Houston Community College (agora Houston City College)", curto: "Houston CC", lat: 29.73693, lng: -95.37603, cidade: "Houston, Texas", aeroportos: ["IAH"], campus: "Central Campus (tem vários campi pela cidade)" },
    pratt:          { planilha: "Pratt Community College", curto: "Pratt", lat: 37.65444, lng: -98.71444, cidade: "Pratt, Kansas", aeroportos: ["ICT"] },
    austin:         { planilha: "Austin Community College", curto: "Austin CC", lat: 30.32711, lng: -97.71318, cidade: "Austin, Texas", aeroportos: ["AUS"], campus: "Highland Campus, a sede (tem vários campi pela cidade)" },
    gardencity:     { planilha: "Garden City Community College", curto: "Garden City", lat: 37.97167, lng: -100.84944, cidade: "Garden City, Kansas", aeroportos: ["GCK"] },
    northwest:      { planilha: "Northwest College", curto: "Northwest", lat: 44.76028, lng: -108.76250, cidade: "Powell, Wyoming", aeroportos: ["COD", "BIL"] },
    broward:        { planilha: "Broward College", curto: "Broward", lat: 26.08028, lng: -80.23444, cidade: "Davie, Flórida", aeroportos: ["FLL", "MIA"], campus: "Central Campus em Davie (tem vários campi)" },
    centralwyoming: { planilha: "Central Wyoming College", curto: "Central Wyoming", lat: 43.03056, lng: -108.42750, cidade: "Riverton, Wyoming", aeroportos: ["RIW", "CPR"] },
  },

  aeroportos: {
    GRU: { lat: -23.43556, lng: -46.47306, nome: "Aeroporto Internacional de Guarulhos", cidade: "Guarulhos, São Paulo" },
    SNA: { lat: 33.67556,  lng: -117.86833, nome: "John Wayne Airport", cidade: "Santa Ana, Califórnia" },
    DSM: { lat: 41.53389,  lng: -93.66306, nome: "Des Moines International Airport", cidade: "Des Moines, Iowa" },
    MDT: { lat: 40.19306,  lng: -76.76333, nome: "Harrisburg International Airport", cidade: "Middletown, Pensilvânia" },
    MSP: { lat: 44.88194,  lng: -93.22167, nome: "Minneapolis–Saint Paul International Airport", cidade: "Minneapolis, Minnesota" },
    CLE: { lat: 41.41167,  lng: -81.84972, nome: "Cleveland Hopkins International Airport", cidade: "Cleveland, Ohio" },
    PWM: { lat: 43.64611,  lng: -70.30917, nome: "Portland International Jetport", cidade: "Portland, Maine" },
    ROC: { lat: 43.11889,  lng: -77.67250, nome: "Frederick Douglass Greater Rochester International Airport", cidade: "Rochester, Nova York" },
    BOS: { lat: 42.36306,  lng: -71.00639, nome: "Logan International Airport", cidade: "Boston, Massachusetts" },
    ALB: { lat: 42.74917,  lng: -73.80194, nome: "Albany International Airport", cidade: "Albany, Nova York" },
    PDX: { lat: 45.58861,  lng: -122.59750, nome: "Portland International Airport", cidade: "Portland, Oregon" },
    CMH: { lat: 39.99806,  lng: -82.89194, nome: "John Glenn Columbus International Airport", cidade: "Columbus, Ohio" },
    ROA: { lat: 37.32560,  lng: -79.97560, nome: "Roanoke–Blacksburg Regional Airport", cidade: "Roanoke, Virgínia" },
    ABE: { lat: 40.65253,  lng: -75.43554, nome: "Lehigh Valley International Airport", cidade: "Allentown, Pensilvânia" },
    BDL: { lat: 41.93917,  lng: -72.68333, nome: "Bradley International Airport", cidade: "Windsor Locks (Hartford), Connecticut" },
    RIC: { lat: 37.50500,  lng: -77.31940, nome: "Richmond International Airport", cidade: "Richmond, Virgínia" },
    CLT: { lat: 35.21389,  lng: -80.94306, nome: "Charlotte Douglas International Airport", cidade: "Charlotte, Carolina do Norte" },
    EWR: { lat: 40.69250,  lng: -74.16860, nome: "Newark Liberty International Airport", cidade: "Newark, Nova Jersey" },
    FLL: { lat: 26.07250,  lng: -80.15278, nome: "Fort Lauderdale–Hollywood International Airport", cidade: "Fort Lauderdale, Flórida" },
    PVD: { lat: 41.72389,  lng: -71.42833, nome: "Rhode Island T. F. Green International Airport", cidade: "Warwick (Providence), Rhode Island" },
    JFK: { lat: 40.64000,  lng: -73.78000, nome: "John F. Kennedy International Airport", cidade: "Nova York, Nova York" },
    SYR: { lat: 43.11111,  lng: -76.10639, nome: "Syracuse Hancock International Airport", cidade: "Syracuse, Nova York" },
    CAK: { lat: 40.91611,  lng: -81.44222, nome: "Akron-Canton Airport", cidade: "North Canton, Ohio" },
    // Aeroportos das community colleges
    BUF: { lat: 42.94056,  lng: -78.73222, nome: "Buffalo Niagara International Airport", cidade: "Buffalo, Nova York" },
    ERI: { lat: 42.08500,  lng: -80.18080, nome: "Erie International Airport", cidade: "Erie, Pensilvânia" },
    SJC: { lat: 37.36278,  lng: -121.92917, nome: "San José Mineta International Airport", cidade: "San José, Califórnia" },
    SFO: { lat: 37.61889,  lng: -122.37500, nome: "San Francisco International Airport", cidade: "San Francisco, Califórnia" },
    ICT: { lat: 37.64994,  lng: -97.43306, nome: "Wichita Dwight D. Eisenhower National Airport", cidade: "Wichita, Kansas" },
    GCK: { lat: 37.92750,  lng: -100.72444, nome: "Garden City Regional Airport", cidade: "Garden City, Kansas" },
    AMA: { lat: 35.21944,  lng: -101.70583, nome: "Rick Husband Amarillo International Airport", cidade: "Amarillo, Texas" },
    IAH: { lat: 29.98444,  lng: -95.34139, nome: "George Bush Intercontinental Airport", cidade: "Houston, Texas" },
    AUS: { lat: 30.19444,  lng: -97.67000, nome: "Austin-Bergstrom International Airport", cidade: "Austin, Texas" },
    COD: { lat: 44.52019,  lng: -109.02381, nome: "Yellowstone Regional Airport", cidade: "Cody, Wyoming" },
    BIL: { lat: 45.80778,  lng: -108.54278, nome: "Billings Logan International Airport", cidade: "Billings, Montana" },
    MIA: { lat: 25.79333,  lng: -80.29056, nome: "Miami International Airport", cidade: "Miami, Flórida" },
    MCO: { lat: 28.42944,  lng: -81.30889, nome: "Orlando International Airport", cidade: "Orlando, Flórida" },
    RIW: { lat: 43.06417,  lng: -108.45972, nome: "Riverton Regional Airport", cidade: "Riverton, Wyoming" },
    CPR: { lat: 42.90806,  lng: -106.46444, nome: "Casper–Natrona County International Airport", cidade: "Casper, Wyoming" },
  },
};
