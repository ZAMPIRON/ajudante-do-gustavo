// =====================================================================
// PERFIL e DOCUMENTOS — editável
// ---------------------------------------------------------------------
// Seu resumo para preencher o Common App e escrever as redações, e a
// lista-mestra de documentos (aba "Documentos" do site).
// =====================================================================

window.PERFIL = {
  nome: "Gustavo Zampiron",
  cidade: "Jundiaí, SP, Brasil",
  escola: "Técnico em Desenvolvimento de Sistemas no SENAI (desde 2025), integrado ao ensino médio do SESI",
  curso: "Computação (Computer Science)",
  entrada: "Outono de 2027 (agosto)",
  portfolio: "zampiron.github.io/portfolio",

  numeros: [
    { rotulo: "SAT", valor: "1110", obs: "Abaixo da faixa de quase todas: não envie (todas são test-optional)." },
    { rotulo: "Duolingo", valor: "105", obs: "Tirado em 1/dez/2026. Várias pedem 115–135: veja o Painel." },
    { rotulo: "Média escolar", valor: "8,87/10", obs: "A planilha estima ≈ 3,4–3,5 em 4,0. Mande na escala 0–10 da escola; o counselor explica a escala." },
    { rotulo: "Família pode mandar", valor: "US$ 250/mês", obs: "US$ 3.000 por ano. A bolsa precisa cobrir quase tudo." },
  ],

  // Para a seção Activities do Common App (até 10) e para as redações.
  atividades: [
    { titulo: "FrequencyON (TCC no SENAI)", texto: "Sistema de presença escolar com reconhecimento facial e totem de PVC. Líder do projeto." },
    { titulo: "Percussão na OFAJ", texto: "Percussionista voluntário da Orquestra Filarmônica do Ápice de Jundiaí, entrou por prova. Concertos gratuitos em vários lugares." },
    { titulo: "Bolsista do Guri (Orquestra Sinfônica de Jundiaí)", texto: "Fez um arranjo próprio para a prova. Mais de 2.000 horas de estudo de música e mais de 100 músicas apresentadas." },
    { titulo: "Projeto MQTT + Arduino (nota máxima no SENAI)", texto: "Interface web que envia mensagem por um broker MQTT (Mosquitto no Ubuntu) para um Arduino piscar um LED em código Morse. Fez a montagem, a interface e o broker." },
    { titulo: "Projeto do robô humanoide", texto: "Escolhido pela professora de Física, com mais 2 alunos da escola inteira, para definir a melhor função de um robô humanoide que viria para a escola." },
    { titulo: "CS50x de Harvard + cursos", texto: "CS50x concluído; cursos de Python, Excel e SQL com certificado." },
    { titulo: "Jiu-jitsu", texto: "Mais de 4 anos de treino, faixa azul." },
    { titulo: "Futebol", texto: "Artilheiro e campeão do campeonato da cidade." },
    { titulo: "Tênis", texto: "Treina sozinho; inscrito no UTR." },
    { titulo: "Projeto Natal Solidário", texto: "Voluntário de logística desde 2019." },
  ],

  cartas: [
    { quem: "Prof. Carlos Ribeiro", papel: "Professor de tecnologia (SENAI)", obs: "Carta principal; também foi o recomendador da Berea." },
    { quem: "Professora de Física (ensino médio)", papel: "Teacher recommendation", obs: "Pediu um resumo do seu ensino médio." },
    { quem: "Professora de música", papel: "Other recommender", obs: "Escrevendo a carta." },
  ],

  diferenciais: [
    "Projetos reais de tecnologia (FrequencyON, MQTT) e curso técnico junto com o ensino médio.",
    "Percussão de alto nível: OFAJ por prova e bolsa no Guri.",
    "Use isso nas redações e no Activities; peça ao counselor para explicar a escala 0–10.",
  ],
};

// Lista-mestra de documentos. Cada item vira uma caixinha na aba Documentos.
// "id" precisa ser único (é o que fica salvo no navegador).
window.DOCUMENTOS = [
  {
    grupo: "Common App (vale para todas)",
    itens: [
      { id: "ca-dados", texto: "Dados pessoais, família e escola preenchidos" },
      { id: "ca-redacao", texto: "Redação principal (Personal Essay, até 650 palavras)" },
      { id: "ca-atividades", texto: "Activities: até 10 atividades (use a aba Perfil)" },
      { id: "ca-honras", texto: "Honors: até 5 prêmios ou destaques" },
      { id: "ca-additional", texto: "Additional Information: explicar o técnico SENAI + SESI e a escala 0–10" },
      { id: "ca-suplementos", texto: "Redações extras de cada faculdade (writing supplements)" },
      { id: "ca-feewaiver", texto: "Fee waiver onde houver taxa de aplicação" },
    ],
  },
  {
    grupo: "Escola (enviado pelo counselor)",
    itens: [
      { id: "esc-report", texto: "School Report + carta do counselor" },
      { id: "esc-historico", texto: "Histórico escolar traduzido para o inglês" },
      { id: "esc-escala", texto: "Explicação da escala de notas (0–10) no School Report" },
      { id: "esc-midyear", texto: "Mid-year report ou notas finais, quando pedirem" },
    ],
  },
  {
    grupo: "Cartas de recomendação",
    itens: [
      { id: "carta-carlos", texto: "Prof. Carlos Ribeiro (tecnologia) enviou no Common App" },
      { id: "carta-fisica", texto: "Professora de Física: mandar o resumo do ensino médio que ela pediu" },
      { id: "carta-musica", texto: "Professora de música enviou como “Other recommender”" },
      { id: "carta-wlu", texto: "2ª carta de professor para a W&L (até 1/fev)" },
    ],
  },
  {
    grupo: "Inglês",
    itens: [
      { id: "det-enviar", texto: "Enviar o Duolingo oficial para cada faculdade que exige (pelo dashboard da Duolingo)" },
      { id: "det-refazer", texto: "Refazer o Duolingo buscando 120–130 antes dos prazos de janeiro" },
      { id: "det-entrevista", texto: "Entrevista InitialView ou Vericant (Bates, W&L e Colgate incentivam)" },
    ],
  },
  {
    grupo: "Bolsa e finanças",
    itens: [
      { id: "fin-css", texto: "CSS Profile (fora do ar desde 27/nov: acompanhar e avisar as faculdades)" },
      { id: "fin-isfaa", texto: "ISFAA/ISAFA (formulário grátis) onde for aceito no lugar do CSS" },
      { id: "fin-cert", texto: "Certification of Finances das faculdades que pedem" },
      { id: "fin-banco", texto: "Carta ou extrato do banco dos seus pais" },
      { id: "fin-npc", texto: "Net Price Calculator de cada faculdade (estimativa do que você pagaria)" },
    ],
  },
  {
    grupo: "Música",
    itens: [
      { id: "mus-video", texto: "Gravar 2 ou 3 peças de percussão contrastantes" },
      { id: "mus-slideroom", texto: "Enviar o portfólio (SlideRoom / arts supplement) onde aceitam" },
    ],
  },
  {
    grupo: "Depois de aceito",
    itens: [
      { id: "dep-comparar", texto: "Comparar as ofertas de bolsa (a maioria responde até 1/mai)" },
      { id: "dep-deposito", texto: "Pagar o depósito de matrícula da escolhida" },
      { id: "dep-i20", texto: "Receber o I-20 e pagar a taxa SEVIS" },
      { id: "dep-visto", texto: "Agendar a entrevista do visto F-1 no consulado" },
      { id: "dep-seguro", texto: "Ver o seguro-saúde obrigatório da faculdade" },
    ],
  },
];
