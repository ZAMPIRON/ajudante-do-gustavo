// =====================================================================
// FACULDADES ADICIONADAS — niveladas com as outras (mesmo formato que a
// ferramenta nivelar_universidade grava pelo site), mas guardadas aqui
// para valer em qualquer navegador. "linhas" tem uma linha por aba da
// planilha, com os cabeçalhos de verdade. A NOTA FINAL e o "Nota: encaixe"
// seguem a regra da aba 0: encaixe = (5 × encaixe antes + infraestrutura) ÷ 6;
// nota = (55 × chance + 20 × bolsa + 25 × encaixe) ÷ 100.
// Se o site nivelar de novo uma delas, a versão do site vale mais.
// Pesquisa da Rollins: 9/dez/2026 (fontes no campo "fontes").
// =====================================================================

window.ADICIONADAS = [
  {
    "id": "rollins",
    "nome": "Rollins College",
    "curto": "Rollins",
    "aeroporto": "MCO",
    "ingles": {
      "regra": "obrigatorio",
      "det": 120,
      "comoLer": "mínimo",
      "texto": "Pedem Duolingo 120 ou mais (TOEFL 80, IELTS 6.5). Dispensa: SAT de leitura (EBRW) 550+ ou 2 anos numa escola em inglês. Com 105 não dá: refaça o Duolingo antes de aplicar.",
      "fonte": "https://www.rollins.edu/apply/international/faqs/"
    },
    "prazos": [
      {
        "data": "2026-12-28",
        "tipo": "ingles",
        "texto": "Refazer o Duolingo (a Rollins pede 120) a tempo do ED II",
        "aprox": true
      },
      {
        "data": "2027-01-05",
        "tipo": "aplicacao",
        "texto": "Early Decision II (obriga a aceitar): só se tiver certeza; pede entrevista em vídeo"
      },
      {
        "data": "2027-02-01",
        "tipo": "aplicacao",
        "texto": "Regular Decision: enviar a aplicação (grátis)"
      },
      {
        "data": "2027-02-01",
        "tipo": "bolsa",
        "texto": "Non-U.S. Citizen Financial Aid Application (no portal, logo depois de aplicar)"
      },
      {
        "data": "2027-04-01",
        "tipo": "resultado",
        "texto": "Resposta do Regular Decision (com a bolsa)"
      },
      {
        "data": "2027-05-01",
        "tipo": "decisao",
        "texto": "Depósito para garantir a vaga (RD)"
      }
    ],
    "enviar": [
      "Non-U.S. Citizen Financial Aid Application (grátis, no portal da Rollins, logo depois de aplicar)",
      "1 carta de recomendação acadêmica (professor ou counselor)"
    ],
    "links": [
      {
        "texto": "Como aplicar (internacional) e prazos",
        "url": "https://www.rollins.edu/apply/international/"
      },
      {
        "texto": "Perguntas frequentes (inglês, bolsa, documentos)",
        "url": "https://www.rollins.edu/apply/international/faqs/"
      },
      {
        "texto": "Bolsas de mérito",
        "url": "https://www.rollins.edu/scholarships-aid/scholarships/"
      },
      {
        "texto": "Custo 2026-27",
        "url": "https://www.rollins.edu/scholarships-aid/tuition/"
      }
    ],
    "aviso": "Pede Duolingo 120 e você tem 105: sem refazer o teste (ou SAT de leitura 550+), a aplicação fica incompleta.",
    "info": [
      "Aplicação grátis (Common App ou site da Rollins), test-optional.",
      "Mérito automático de US$ 15–32 mil por ano, sem formulário; tuition integral só para candidatos muito competitivos.",
      "A bolsa Alfond (custo total, até 10 por ano) era para quem aplicou em ED I ou EA até 15/nov/2026: já passou.",
      "Ajuda por necessidade para internacional existe, mas é limitada; precisa pedir junto com a aplicação.",
      "Seguro-saúde obrigatório para internacional, cobrado à parte (dá para dispensar com plano equivalente).",
      "Se for aprovado: Certificate of Financial Resources antes da matrícula.",
      "ED II (5/jan) obriga a aceitar e pede formulário de ED + entrevista em vídeo com a counselor."
    ],
    "fontes": [
      "https://www.rollins.edu/apply/international/",
      "https://www.rollins.edu/apply/international/faqs/",
      "https://www.rollins.edu/apply/first-time/",
      "https://www.rollins.edu/scholarships-aid/tuition/",
      "https://rollins.edu/scholarships-aid/scholarships/alfond-scholars-program/",
      "https://www.rollins.edu/international-student-scholar-services/health-care-insurance/",
      "https://www.rollins.edu/news/rollins-ranked-no-1-regional-university-in-the-south-2024/",
      "https://bigfuture.collegeboard.org/colleges/rollins-college/admissions",
      "https://www.princetonreview.com/college/rollins-college-1023763",
      "https://catalog.rollins.edu/preview_program.php?catoid=22&poid=1226",
      "https://rollinssports.com/news/2026/5/28/mens-tennis-caps-historic-year-with-top-ten-ranks.aspx"
    ],
    "linhas": {
      "0. As 20 do Common App": {
        "Entra nas 20?": "Reserva (fora das 20)",
        "Rodada sugerida": "RD",
        "Nota: chance c/ bolsa 100%": 2,
        "Nota: bolsa": 4.5,
        "Nota: encaixe": 6.3,
        "NOTA FINAL": 3.6,
        "Chance estimada de entrar COM bolsa ~100%": "~1–3%",
        "Por quê": "NOVA: bolsa integral (Alfond) só p/ quem aplicou até 15/nov; pede Duolingo 120",
        "Nota: infraestrutura (0–10)": 7.5,
        "Encaixe antes da infraestrutura": 6,
        "Infraestrutura: por quê (estimativa)": "Tennis & Golf Center novo (out/2025); campus bonito à beira do Lake Virginia; Bush Science Center; moradia e refeitório bons; computação em departamento pequeno"
      },
      "1. Prioridade": {
        "Prazo da aplicação": "RD 1/fev/2027 (ED II: 5/jan/2027)",
        "Quando sai o resultado (e a bolsa)": "Até 1/abr (RD), com a bolsa • ED II: até 1/fev",
        "Prazo/form. de bolsa": "Junto com a aplicação (prioridade 1/fev)",
        "Formulário de bolsa": "Non-U.S. Citizen Financial Aid Application (grátis, no portal da Rollins; substitui o CSS)",
        "Depende do CSS?": "Não depende",
        "Cobre 100%?": "NÃO (parcial)",
        "Chance de entrar COM bolsa ~100% (como vai aplicar)": "~1–3% (RD)",
        "Portfólio de música": "Percussion Ensemble aberto a quem não cursa música (com autorização do professor); veja no Common App se aceita 'arts supplement'",
        "Mandar SAT 1110?": "NÃO",
        "Você paga por mês (R$, estim.)": 26844.58,
        "Cabe no limite?": "✖ Passa",
        "O que fazer": "Refazer o Duolingo (precisa 120) e aplicar RD até 1/fev; mandar o formulário de ajuda logo depois",
        "Entra nas 20 do Common App? (sugestão)": "Reserva (fora das 20)",
        "Seguro-saúde: a bolsa cobre?": "? Confirmar – Seguro OBRIGATÓRIO para internacional, cobrado à parte (valor 2026-27 não publicado; estimei US$ 2.500); não achei se a bolsa cobre",
        "Seguro (US$/ano)": 2500,
        "Pior caso por mês (R$) se o seguro não for coberto": 27990.41
      },
      "2. Ficha completa": {
        "Cidade / Estado": "Winter Park, Flórida (grande Orlando)",
        "Tipo": "Liberal arts (no U.S. News: universidade regional)",
        "Nº de alunos": "~2.700 (aprox.)",
        "Rank EUA (U.S. News 2027)": "#2 Regional Universities South (U.S. News 2026)",
        "Rank mundial": "Não aparece",
        "Taxa de aceitação": "~48–53%",
        "% internacionais": "~8%",
        "Tem Computação?": "Sim",
        "Custo anual total (US$)": 83570,
        "Política de bolsa p/ internacional": "Mérito automático US$ 15–32 mil/ano (tuition integral só p/ muito competitivos) + ajuda por necessidade LIMITADA p/ internacional",
        "Need-blind ou need-aware?": "Need-aware (ajuda limitada p/ internacional)",
        "Bolsa de mérito": "Automática: US$ 15–32 mil/ano; Alfond (custo total, até 10/ano) só p/ ED I/EA até 15/nov – já passou",
        "Trabalho no campus": "Sim (F-1: até 20 h/semana)",
        "Taxa de inscrição": "Grátis",
        "Política de teste": "Test-optional",
        "Mandar SAT 1110?": "NÃO",
        "Prazo da aplicação": "RD 1/fev/2027 (ED II: 5/jan/2027)",
        "Prazo da bolsa": "Junto com a aplicação (prioridade 1/fev)",
        "Formulário de bolsa": "Non-U.S. Citizen Financial Aid Application (grátis, no portal da Rollins; substitui o CSS)",
        "Custo de vida da cidade": "Médio-alto (grande Orlando)",
        "Esportes e música": "Tênis D-II forte (top 10 nacional em 2026), futebol, música",
        "Pontos fortes p/ você": "Calor o ano todo; tênis forte com centro novo; voo direto até Orlando; aplicação grátis e sem CSS; mérito automático",
        "Pontos fracos p/ você": "Pede Duolingo 120 (você tem 105); ajuda p/ internacional limitada; a bolsa integral (Alfond) já fechou; custo alto",
        "Sua música aqui": "Percussion Ensemble aberto a quem não cursa música (com autorização do professor); veja no Common App se aceita 'arts supplement'"
      },
      "3. Early Decision": {
        "Chance de entrar JÁ com bolsa ~100%": 2.5,
        "Bolsa 100% (CSS e seguro-saúde)": 4.5,
        "Tecnologia e startups": 6,
        "Clima (frio x Jundiaí)": 9.5,
        "Tênis (quadra coberta/clima)": 9,
        "Peso no currículo": 4,
        "Música": 5,
        "Peso no currículo (prestígio)": "★★☆☆☆  #2 Regional Universities South (U.S. News 2026); não entra no ranking de Liberal Arts",
        "Tecnologia e parcerias com empresas/startups": "★★★☆☆  Computação no Depto. de Matemática e Computação (pequeno); forte em empreendedorismo; Orlando tem polo de simulação, games e aeroespacial",
        "Prazo ED II": "5/jan/2027",
        "Prazo da bolsa": "Junto com a aplicação",
        "Formulário de bolsa": "Non-U.S. Citizen Financial Aid Application (grátis, no portal da Rollins; substitui o CSS)",
        "Depende do CSS?": "Não",
        "Vantagem do ED": "ED pede entrevista em vídeo com a counselor e formulário de ED; não achei número de ED x RD",
        "Chance de entrar JÁ COM bolsa ~100% (ED II, estimativa)": "~2–4% (~50% geral, mas a ajuda p/ internacional é limitada e o ED obriga a aceitar)",
        "Cobre 100%?": "NÃO (mérito + ajuda limitada)",
        "Estimativa de bolsa antes?": "Use o Net Price Calculator",
        "A favor": "Clima quente; tênis forte; sem CSS; ED II dá 1 mês a mais de chance",
        "Contra": "ED obriga a aceitar sem saber se a bolsa cobre tudo; Duolingo 120 até 5/jan; custo alto",
        "Seguro-saúde: a bolsa cobre?": "? Confirmar – Seguro OBRIGATÓRIO para internacional, cobrado à parte (valor 2026-27 não publicado; estimei US$ 2.500); não achei se a bolsa cobre (US$ 2.500/ano, estimado)",
        "Música e percussão: aulas | grupos de percussão | orquestra/banda | ambiente": "5.0 = aulas 1 + grupos 1.5 + orquestra 1 + ambiente 1.5 • Preço da aula particular: não achei • Percussion & Mallet Ensemble (aberto a não-músicos, com autorização) + 10 O'Clock Jazz Ensemble • Orquestra: confirmar • Bach Festival Society em Winter Park"
      },
      "4. Clima e cidade": {
        "Cidade": "Winter Park, Flórida (grande Orlando)",
        "Janeiro (inverno) mín/máx °C": "10 / 22",
        "Julho (verão) mín/máx °C": "23 / 33",
        "Neve": "Nunca neva (temporada de furacões jun–nov)",
        "Vento (importante p/ tênis ao ar livre)": "🌬️ Pouco: interior, cidade de lagos; tempestades no verão",
        "Quadra de tênis coberta?": "Não: quadras ao ar livre no Tennis & Golf Center novo (calor o ano todo)",
        "Custo de vida": "Médio-alto",
        "Aeroporto mais perto": "Orlando (MCO, ~25 min)",
        "Voos desde Guarulhos": "DIRETO até Orlando (confirmar companhia e datas)",
        "Tempo de viagem (porta a porta, aprox.)": "~9 h + 25 min",
        "Gasto pessoal/mês (estim.)": "US$ 250–400"
      },
      "6. Perfil de quem entra": {
        "Aceitação geral": "~48–53%",
        "Vantagem do ED (ED x Regular)": "Tem ED I e ED II (com entrevista em vídeo); sem número oficial",
        "SAT 25% (piso da faixa)": 1210,
        "SAT 75% (teto da faixa)": 1340,
        "Seu SAT está abaixo do piso em…": "100 pontos – NÃO envie",
        "Notas / ranking dos aprovados": "—",
        "Internacionais na turma": "~8%",
        "Admissão p/ internacional que pede bolsa": "Need-aware (ajuda limitada p/ internacional)",
        "Empréstimo na bolsa?": "Confirmar",
        "Cobre 100%? (aba 3)": "NÃO (parcial)",
        "Chance de entrar COM bolsa ~100% (como vai aplicar – puxada da aba 0)": "~1–3% (RD)",
        "Fonte": "rollins.edu; BigFuture; Princeton Review; U.S. News via rollins.edu"
      },
      "Minhas inscrições": {
        "Status": "Não comecei",
        "Anotação (o que falta)": "Reserva: fora das 20 • precisa Duolingo 120 (você tem 105)",
        "Prazo": "1/fev (Regular Decision)",
        "Resultado sai": "Até 1/abr",
        "Nas 20 do Common App?": "Reserva"
      }
    },
    "campos": {
      "grupo": "reserva"
    },
    "adicionadaEm": "2026-12-09",
    "niveladaEm": "2026-12-09"
  }
];
