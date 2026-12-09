// =====================================================================
// CURADORIA — dados escritos à mão (pode editar à vontade no VS Code)
// ---------------------------------------------------------------------
// O resto dos dados vem da planilha (dados/planilha.js). Aqui ficam as
// coisas que a planilha não tem em formato de computador:
//   • prazos com data (AAAA-MM-DD) para o painel e a linha do tempo
//   • o que cada faculdade pede de inglês (Duolingo)
//   • documentos específicos de cada faculdade ("enviar" vira caixinha;
//     "info" é só para saber, sem caixinha)
//   • links oficiais
// Pesquisa: 29/nov/2026 (planilha), 7/dez/2026 (inglês e prazos) e
// 8–9/dez/2026 (respostas das faculdades por e-mail sobre o CSS fora do ar).
// Sempre confirme no site oficial antes de enviar.
// "planilha" corrige o que vem da planilha (Resumo, "O que falta", "O que
// fazer"), ex.: { bolsaForm, bolsaPrazoTexto, dependeCSS, anotacao, oQueFazer, taxa }.
// Quando "bolsaForm" é corrigido, o "enviar" daqui é a regra para a bolsa.
// Os prazos e os itens de "enviar" são guardados pela posição na lista:
// para não bagunçar o que já foi marcado, adicione itens novos no FIM.
//
// Tipos de prazo: 'aplicacao', 'bolsa', 'ingles', 'portfolio',
//                 'resultado', 'decisao', 'tarefa'
// Regras de inglês: 'obrigatorio', 'opcional', 'incentivado'
// =====================================================================

window.CURADORIA = {
  atualizadoEm: "2026-12-09",

  // Sua nota atual no Duolingo English Test (DET). Mude quando refizer.
  seuDuolingo: 105,

  universidades: [
    {
      id: "soka",
      nome: "Soka University of America",
      curto: "Soka",
      aeroporto: "SNA",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-02-15", tipo: "bolsa", texto: "Formulário de ajuda da Soka (prazo de prioridade)" },
        { data: "2027-03-02", tipo: "bolsa", texto: "Formulário de ajuda (prazo final)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 115,
        comoLer: "mínimo preferido",
        texto: "Preferem Duolingo 115 ou mais (TOEFL 80 na escala antiga). A nota precisa ir direto da Duolingo para “Soka University of America Undergraduate Admissions”.",
        fonte: "https://www.soka.edu/admission_aid/applying-to-soka.aspx",
      },
      enviar: [
        "Formulário de ajuda financeira próprio da Soka (grátis)",
        "Pedir o fee waiver do Common App (a taxa é US$ 45)",
      ],
      aviso: "Não tem curso de Computação: só vale se você aceitar outro curso.",
      links: [
        { texto: "Como aplicar (internacional)", url: "https://www.soka.edu/admission_aid/applying-to-soka.aspx" },
      ],
    },
    {
      id: "grinnell",
      nome: "Grinnell College",
      curto: "Grinnell",
      aeroporto: "DSM",
      prazos: [
        { data: "2027-01-05", tipo: "aplicacao", texto: "Early Decision II (o seu ED): enviar a aplicação" },
        { data: "2027-01-05", tipo: "bolsa", texto: "CSS Profile (código 6252)" },
        { data: "2027-02-05", tipo: "resultado", texto: "Resultado do Early Decision II (início de fevereiro)", aprox: true },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Obrigatório mandar TOEFL, IELTS ou Duolingo oficial. Não achei nota mínima publicada.",
        fonte: "https://www.grinnell.edu/admission/apply/international/faq",
      },
      enviar: [
        "Early Decision Agreement assinado (você, seus pais e o counselor), no Common App",
        "CSS Profile (US$ 25, a Grinnell não dá isenção; código 6252)",
      ],
      info: [
        "Aplicação grátis (não tem taxa).",
        "E-mail sobre o CSS fora do ar enviado em 8/dez para askgrin@grinnell.edu: ainda sem resposta. É o ED II, então é prioridade cobrar.",
      ],
      aviso: "É o seu Early Decision: se for aceito com bolsa suficiente, você é obrigado a ir e retira as outras aplicações.",
      links: [
        { texto: "Perguntas de internacionais", url: "https://www.grinnell.edu/admission/apply/international/faq" },
      ],
    },
    {
      id: "fandm",
      nome: "Franklin & Marshall College",
      curto: "F&M",
      aeroporto: "MDT",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-15", tipo: "bolsa", texto: "International Aid Form (grátis, no portal) ou CSS" },
        { data: "2027-01-01", tipo: "aplicacao", texto: "Enviar até aqui para usar a isenção da taxa" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Pedem TOEFL, IELTS, Duolingo ou PTE de quem teve menos de 3 anos de aula em inglês. Sem nota mínima publicada.",
        fonte: "https://fandm.edu/apply/international-first-year-application-checklist.html",
      },
      enviar: [
        "Carta do counselor + 1 carta acadêmica (de professor)",
        "International Aid Form (grátis, pelo portal) ou CSS Profile",
        "No Common App, na seção de fee waiver da F&M, escolher “F&M Fee Waiver” e enviar até 1/jan",
      ],
      info: ["E-mail de 9/dez: a isenção da taxa de aplicação foi estendida até 1/jan/2027."],
      planilha: {
        taxa: "Isenção estendida até 1/jan/2027: no Common App, escolher “F&M Fee Waiver” e enviar até 1/jan",
        oQueFazer: "Enviar até 1/jan para usar a isenção da taxa (escolher “F&M Fee Waiver” no Common App)",
      },
      links: [
        { texto: "Checklist do internacional", url: "https://fandm.edu/apply/international-first-year-application-checklist.html" },
      ],
    },
    {
      id: "macalester",
      nome: "Macalester College",
      curto: "Macalester",
      aeroporto: "MSP",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision (trocar de ED II para RD no Common App)" },
        { data: "2027-01-22", tipo: "bolsa", texto: "ISAFA + Financial Declaration Form (RD)" },
      ],
      ingles: {
        regra: "opcional",
        det: null,
        comoLer: "opcional",
        texto: "A prova de inglês é OPCIONAL (recomendada para quem teve menos de 2 anos de aula em inglês). Também aceitam entrevista InitialView ou Vericant. Pense se vale mandar o 105.",
        fonte: "https://www.macalester.edu/admissions/apply/first-year/",
      },
      enviar: [
        "Mudar a rodada de Early Decision II para Regular Decision no Common App",
        "ISAFA (grátis) no lugar do CSS: a Macalester não dá isenção do CSS",
        "Financial Declaration Form (no portal)",
      ],
      aviso: "A Macalester não faz entrevista online com internacionais.",
      links: [
        { texto: "Aplicação de primeiro ano", url: "https://www.macalester.edu/admissions/apply/first-year/" },
      ],
    },
    {
      id: "oberlin",
      nome: "Oberlin College (Arts & Sciences)",
      curto: "Oberlin",
      aeroporto: "CLE",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS ou ISAFA + International Certification of Finances" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Exigem TOEFL, IELTS ou Duolingo oficial. Dá para pedir dispensa por e-mail, mas quem manda nota é visto com melhores olhos.",
        fonte: "https://oberlin.edu/admissions-and-aid/arts-and-sciences/testing-policy",
      },
      enviar: [
        "International Certification of Finances (obrigatória para todo internacional)",
        "CSS Profile ou ISAFA (se a taxa do CSS pesar)",
        "Gravação de percussão: tem conservatório, então a música pesa muito",
      ],
      links: [
        { texto: "Política de testes", url: "https://oberlin.edu/admissions-and-aid/arts-and-sciences/testing-policy" },
      ],
    },
    {
      id: "bowdoin",
      nome: "Bowdoin College",
      curto: "Bowdoin",
      aeroporto: "PWM",
      prazos: [
        { data: "2027-01-05", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
      ],
      ingles: {
        regra: "opcional",
        det: null,
        comoLer: "opcional",
        texto: "Prova de inglês OPCIONAL para internacionais. Se mandar, não dá para apagar depois. Pense se vale mandar o 105.",
        fonte: "https://www.bowdoin.edu/admissions/international/",
      },
      enviar: [
        "Papéis de bolsa (CSS ou ISFAA) só DEPOIS de ser aceito",
        "Arts supplement de música (confirmar no Common App)",
      ],
      aviso: "Need-blind para internacional: pedir bolsa não pesa contra você.",
      links: [
        { texto: "Internacionais", url: "https://www.bowdoin.edu/admissions/international/" },
      ],
    },
    {
      id: "rochester",
      nome: "University of Rochester",
      curto: "Rochester",
      aeroporto: "ROC",
      prazos: [
        { data: "2027-01-04", tipo: "bolsa", texto: "CSS Profile (código 2928): mandar quando o College Board avisar que voltou; atraso não penaliza" },
        { data: "2027-02-15", tipo: "portfolio", texto: "Portfólio de música (confirmar a data)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 120,
        comoLer: "recomendado, confirmar",
        texto: "Todo internacional precisa provar inglês (ou pedir dispensa) até o prazo. O site tem uma tabela de notas recomendadas; sites de agências citam Duolingo 120. Confirme no portal.",
        fonte: "https://admissions.rochester.edu/applying/international-students/",
      },
      enviar: [
        "CSS Profile (quando voltar; atraso não penaliza)",
        "Portfólio de música (confirmar o prazo)",
      ],
      info: [
        "E-mail de 30/nov (admit@admissions.rochester.edu): o CSS fora do ar não prejudica a decisão de admissão, a ajuda financeira nem o prazo de bolsa prioritária de 1/dez, inclusive a indicação Handler.",
        "Como a aplicação foi enviada antes de 1/dez, o CSS atrasado não é penalizado. A resposta não falou nada sobre ISFAA.",
      ],
      planilha: {
        bolsaPrazoTexto: "Quando o College Board avisar que o CSS voltou (atraso não penaliza)",
        anotacao: "CSS quando voltar (atraso não penaliza) • portfólio de música até 15/fev (confirmar)",
        oQueFazer: "ENVIADA • CSS quando o College Board avisar que voltou (atraso não penaliza) • portfólio de música até 15/fev (confirmar)",
      },
      aviso: "Para internacional, precisar de bolsa pesa na admissão (muito seletivo).",
      links: [
        { texto: "Internacionais", url: "https://admissions.rochester.edu/applying/international-students/" },
      ],
    },
    {
      id: "bates",
      nome: "Bates College",
      curto: "Bates",
      aeroporto: "PWM",
      prazos: [
        { data: "2027-01-10", tipo: "aplicacao", texto: "Regular Decision (algumas páginas dizem 15/jan: mande até 10/jan)" },
        { data: "2027-01-10", tipo: "bolsa", texto: "BISAFA (formulário próprio, grátis, no portal)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Obrigatória se o inglês não foi a língua das suas aulas por 4 anos. Só aceitam nota OFICIAL (nada autodeclarado). Uma entrevista InitialView ou Vericant deixa a aplicação mais competitiva.",
        fonte: "https://www.bates.edu/admission/apply/international-students",
      },
      enviar: [
        "BISAFA (grátis, no portal): não precisa de CSS",
        "Nota oficial do Duolingo enviada pela Duolingo",
        "Entrevista InitialView ou Vericant (incentivada)",
        "Portfólio de música (aceitam arts supplement)",
      ],
      links: [
        { texto: "Internacionais", url: "https://www.bates.edu/admission/apply/international-students" },
      ],
    },
    {
      id: "brandeis",
      nome: "Brandeis University",
      curto: "Brandeis",
      aeroporto: "BOS",
      prazos: [
        { data: "2027-01-02", tipo: "aplicacao", texto: "Regular Decision: a página oficial de prazos diz 2/jan (mande até 1/jan)" },
        { data: "2027-01-02", tipo: "bolsa", texto: "ISFAA (no lugar do CSS) + Certification of Finances (portal DEISconnect)" },
      ],
      correcao: "A planilha dizia “~15/jan (confirmar)”. A página oficial de prazos da Brandeis mostra 2/jan para o Regular Decision; outras páginas antigas dizem 1/jan ou 15/jan. Mande até 1/jan para não arriscar. Bolsa: o site dizia CSS Profile; no e-mail de 8/dez (sfs@brandeis.edu) a Brandeis disse que, se você não puder pagar a taxa do CSS, pode mandar o ISFAA no lugar (o PDF “27-28 ISFAA.pdf” veio anexo).",
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Pedem TOEFL, IELTS, Duolingo ou Cambridge. O Duolingo tem que ir direto da Duolingo. Não achei nota mínima.",
        fonte: "https://www.brandeis.edu/admissions/apply/international.html",
      },
      enviar: [
        "ISFAA (no lugar do CSS; PDF recebido por e-mail em 8/dez)",
        "Certification of Finances no portal DEISconnect + documento do banco",
      ],
      planilha: {
        bolsaForm: "ISFAA no lugar do CSS (PDF recebido por e-mail em 8/dez) + Certification of Finances",
        dependeCSS: "Não: aceita o ISFAA no lugar do CSS",
        anotacao: "ISFAA no lugar do CSS (PDF recebido por e-mail em 8/dez)",
      },
      links: [
        { texto: "Prazos", url: "https://www.brandeis.edu/admissions/apply/dates.html" },
        { texto: "Bolsa: prazos e documentos", url: "https://www.brandeis.edu/student-financial-services/financial-aid/filing.html" },
        { texto: "Internacionais", url: "https://www.brandeis.edu/admissions/apply/international.html" },
      ],
    },
    {
      id: "union",
      nome: "Union College",
      curto: "Union",
      aeroporto: "ALB",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-15", tipo: "bolsa", texto: "Certification of Finances da Union (grátis, pelo portal, depois de aplicar)" },
        { data: "2027-02-15", tipo: "decisao", texto: "Se a Grinnell negar: mudar a Union para ED II (e-mail + acordo de ED)" },
      ],
      correcao: "O site dizia CSS Profile (código 2920) + Certification of Finances mandada por e-mail junto com a aplicação. No e-mail de 8/dez (finaid@union.edu) a Union disse que NÃO pede e NÃO aceita o CSS Profile de internacionais: só a Certification of Finances da Union, que é grátis e vai pelo portal do candidato depois de aplicar.",
      ingles: {
        regra: "obrigatorio",
        det: 125,
        comoLer: "nota competitiva",
        texto: "Obrigatório. A página oficial lista as notas “mais competitivas”; segundo o goarno.io, que copia essa página, são Duolingo 125, TOEFL 90 e IELTS 7. Confira no site.",
        fonte: "https://union.edu/admissions/apply/international",
      },
      enviar: [
        "Certification of Finances da Union (grátis, pelo portal)",
      ],
      info: [
        "No formulário: seus dados e os dos pais (profissão, cargo e salário anual) e quanto a família consegue pagar em cada um dos 4 anos, tudo em dólar.",
        "Assinaturas: a sua e a de um dos pais ou responsável.",
        "Extrato bancário não é obrigatório (a Union só pede se entrar em contato). Dúvidas: admissions@union.edu",
      ],
      planilha: {
        bolsaForm: "Só a Certification of Finances da Union (grátis, pelo portal, depois de aplicar). NÃO pede nem aceita o CSS",
        bolsaPrazoTexto: "Pelo portal do candidato, depois de aplicar",
        dependeCSS: "Não: a Union não pede nem aceita o CSS de internacional",
        anotacao: "Certification of Finances da Union (grátis, pelo portal) • pode virar ED II até 15/fev se a Grinnell negar",
      },
      aviso: "A Union tem bolsas de mérito para internacionais, além da bolsa por necessidade. No Certification of Finances, o valor anual deve ser o que a família realmente consegue pagar. Seguro-saúde, livros e viagens ficam fora desse valor.",
      links: [
        { texto: "Internacionais", url: "https://union.edu/admissions/apply/international" },
        { texto: "Certification of Finances (PDF)", url: "https://www.union.edu/sites/default/files/admissions/202607/union-certification-finances0.pdf" },
      ],
    },
    {
      id: "reed",
      nome: "Reed College",
      curto: "Reed",
      aeroporto: "PDX",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-15", tipo: "bolsa", texto: "ISFAA da Reed pelo portal (no lugar do CSS)" },
      ],
      correcao: "O site dizia CSS Profile (código 4654). No e-mail de 8/dez (financial.aid@reed.edu) a Reed disse que aceita o ISFAA no lugar do CSS se a taxa do CSS pesar, e avalia do mesmo jeito. O prazo continua 15/jan/2027.",
      ingles: {
        regra: "incentivado",
        det: 145,
        comoLer: "média dos aprovados",
        texto: "Incentivado, mas NÃO obrigatório. Não há mínimo; a média de quem entra é Duolingo 145+ (TOEFL 110+, IELTS 7+). Pense se vale mandar o 105.",
        fonte: "https://www.reed.edu/apply/guide-to-applying/international/",
      },
      enviar: [
        "ISFAA da Reed pelo portal (no lugar do CSS)",
        "Entrevista opcional (eles valorizam)",
      ],
      planilha: {
        bolsaForm: "ISFAA da Reed pelo portal (no lugar do CSS; avaliam do mesmo jeito)",
        bolsaPrazoTexto: "15/jan/2027 (se o ISFAA aparecer no portal um dia depois da aplicação, não é atraso)",
        dependeCSS: "Não: aceita o ISFAA da Reed no lugar do CSS",
        anotacao: "ISFAA da Reed pelo portal (no lugar do CSS) até 15/jan",
      },
      info: [
        "Se o ISFAA aparecer no portal um dia depois de enviar a aplicação, não conta como atraso.",
        "Leva de 4 a 5 dias úteis para o checklist mostrar o ISFAA como recebido e o CSS como dispensado.",
        "Agora não precisa mandar imposto de renda nem comprovante de renda.",
        "O College Board espera que o CSS volte até o fim de dezembro (segundo a Reed, 8/dez).",
      ],
      aviso: "O ISFAA tem que ser a versão da Reed, enviada pelo portal do candidato: um PDF mandado por e-mail NÃO conta. Ele não pode ser editado depois de enviado, então confira tudo antes.",
      links: [
        { texto: "Internacionais", url: "https://www.reed.edu/apply/guide-to-applying/international/" },
      ],
    },
    {
      id: "kenyon",
      nome: "Kenyon College",
      curto: "Kenyon",
      aeroporto: "CMH",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-15", tipo: "bolsa", texto: "ISFAA (grátis) ou CSS (código 1370)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 120,
        comoLer: "incentivado",
        texto: "Quem estuda em escola que não é em inglês precisa mandar. Uma página antiga (arquivo) do site da Kenyon incentiva Duolingo 120 ou mais (IELTS 7, TOEFL 100): confira a regra atual.",
        fonte: "https://www-archive.kenyon.edu/admissions-aid/how-to-apply/international-students/toefl-ielts-and-other-international-examinations/",
      },
      enviar: [
        "ISFAA (grátis) ou CSS Profile (código 1370)",
      ],
      info: ["Aplicação grátis (não tem taxa)."],
      links: [
        { texto: "Prazos", url: "https://www.kenyon.edu/admissions-aid/how-to-apply/admissions-deadlines/" },
      ],
    },
    {
      id: "wlu",
      nome: "Washington and Lee University",
      curto: "W&L",
      aeroporto: "ROA",
      prazos: [
        { data: "2026-12-15", tipo: "aplicacao", texto: "Prova de inglês (Duolingo) para a Johnson" },
        { data: "2027-02-15", tipo: "bolsa", texto: "CSS (com waiver) + International Grant Supplement" },
      ],
      correcao: "O site dizia que faltavam Duolingo, 2ª carta de professor e portfólio até 1/fev. O e-mail de 7/dez “W&L Johnson Application: Missing Materials” diz que falta SÓ a prova de inglês (Duolingo), com prazo de 15/dez/2026, para completar a aplicação e a candidatura à bolsa Johnson. URGENTE.",
      ingles: {
        regra: "obrigatorio",
        det: 130,
        comoLer: "típico dos aprovados",
        texto: "Quem é aprovado costuma ter Duolingo 130, IELTS 7 ou TOEFL 100 (olham no contexto). Também aceitam entrevista InitialView. Para a Johnson, o Duolingo tem que chegar até 15/dez/2026 (e-mail de 7/dez).",
        fonte: "https://www.wlu.edu/admissions/apply/for-international-applicants/english-proficiency-policy",
      },
      enviar: [
        "Duolingo até 15/dez/2026 (é o único material que falta para a Johnson)",
        "CSS Profile (eles dão waiver) + International Grant Supplement até 15/fev",
      ],
      aviso: "URGENTE: falta só o Duolingo, até 15/dez/2026. A aplicação já foi enviada e a Johnson Scholarship aparece como recebida no portal.",
      planilha: {
        anotacao: "URGENTE: Duolingo até 15/dez (único material que falta) • CSS + International Grant Supplement até 15/fev",
        oQueFazer: "ENVIADA (Johnson recebida) • Duolingo até 15/dez (único que falta) • CSS + International Grant Supplement até 15/fev",
      },
      links: [
        { texto: "Política de inglês", url: "https://www.wlu.edu/admissions/apply/for-international-applicants/english-proficiency-policy" },
      ],
    },
    {
      id: "lehigh",
      nome: "Lehigh University",
      curto: "Lehigh",
      aeroporto: "ABE",
      prazos: [
        { data: "2027-01-01", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-01", tipo: "bolsa", texto: "Certificate of Finances + CSS ou ISAFA (mande junto; a página internacional fala em até 15/jan)" },
      ],
      correcao: "Confirmado: a página de aplicação e o Common App dizem 1/jan para ED II e Regular Decision.",
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Obrigatório, a não ser que seus 2 últimos anos completos tenham sido em inglês. Não achei nota mínima publicada.",
        fonte: "https://www2.lehigh.edu/admissions/international-students",
      },
      enviar: [
        "Lehigh Questions + Writing Supplement (no Common App)",
        "Certificate of Finances da Lehigh",
        "CSS Profile ou ISAFA (se a taxa do CSS pesar)",
      ],
      links: [
        { texto: "Como aplicar", url: "https://www2.lehigh.edu/admissions/apply" },
        { texto: "Internacionais", url: "https://www2.lehigh.edu/admissions/international-students" },
      ],
    },
    {
      id: "amherst",
      nome: "Amherst College",
      curto: "Amherst",
      aeroporto: "BDL",
      prazos: [
        { data: "2027-01-05", tipo: "aplicacao", texto: "Regular Decision (confirmar: no ciclo passado foi 6/jan)" },
        { data: "2027-01-05", tipo: "bolsa", texto: "CSS ou ISFAA grátis pedido no portal (confirmar)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Obrigatório para quem não fez os 2 últimos anos em escola de língua inglesa. Para mandar o Duolingo, procure “Amherst College”. Não achei nota mínima.",
        fonte: "https://www.questbridge.org/partners/college-partners/amherst-college/application-requirements",
      },
      enviar: [
        "CSS Profile ou ISFAA (grátis, pedido no portal: confirmar)",
      ],
      aviso: "Need-blind para internacional e sem empréstimo, mas aceita ~1–2% de quem pede bolsa total.",
      links: [
        { texto: "Site", url: "https://www.amherst.edu" },
      ],
    },
    {
      id: "cwru",
      nome: "Case Western Reserve University",
      curto: "Case Western",
      aeroporto: "CLE",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-02-01", tipo: "bolsa", texto: "Documentos de bolsa do Regular Decision (CSS)" },
      ],
      correcao: "Confirmado no site: Regular Decision e ED II em 15/jan.",
      ingles: {
        regra: "obrigatorio",
        det: 115,
        comoLer: "mínimo",
        texto: "A tabela de notas aceitas pede Duolingo 115, IELTS 7 ou TOEFL 90. Dispensa só com SAT de leitura e escrita 630+.",
        fonte: "https://case.edu/admission/apply/international-applicants",
      },
      enviar: [
        "CSS Profile",
      ],
      info: [
        "Bolsas de mérito: todo internacional é considerado automaticamente.",
        "E-mail sobre o CSS fora do ar enviado em 8/dez para financialaid@case.edu: ainda sem resposta.",
      ],
      links: [
        { texto: "Internacionais", url: "https://case.edu/admission/apply/international-applicants" },
        { texto: "Prazos", url: "https://case.edu/admission/apply" },
      ],
    },
    {
      id: "richmond",
      nome: "University of Richmond",
      curto: "Richmond",
      aeroporto: "RIC",
      prazos: [
        { data: "2027-02-15", tipo: "bolsa", texto: "CSS (código 5569) + Certification of Financial Responsibility (meados de fevereiro)", aprox: true },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 135,
        comoLer: "nota competitiva",
        texto: "Só aceitam relatório OFICIAL. A nota “competitiva” é Duolingo 135, TOEFL 100 ou IELTS 7.5.",
        fonte: "https://admission.richmond.edu/process/international/english-proficiency.html",
      },
      enviar: [
        "CSS Profile (código 5569): peça a isenção no Spider Portal",
        "Certification of Financial Responsibility",
      ],
      info: [
        "O seguro-saúde da universidade é obrigatório para internacional.",
        "E-mail sobre o CSS fora do ar enviado em 8/dez para intladm@richmond.edu (e antes para admission@richmond.edu): ainda sem resposta.",
      ],
      aviso: "Já enviada. A taxa de aplicação é dispensada para internacionais.",
      links: [
        { texto: "Internacionais", url: "https://admission.richmond.edu/process/international/" },
        { texto: "Inglês", url: "https://admission.richmond.edu/process/international/english-proficiency.html" },
      ],
    },
    {
      id: "williams",
      nome: "Williams College",
      curto: "Williams",
      aeroporto: "ALB",
      prazos: [
        { data: "2027-01-04", tipo: "aplicacao", texto: "Regular Decision: enviar a aplicação" },
        { data: "2027-01-04", tipo: "portfolio", texto: "Portfólio de música no SlideRoom" },
      ],
      correcao: "A planilha dizia 5/jan. O site oficial da Williams diz 4/jan para o Regular Decision. Bolsa: o site dizia CSS Profile até 4/jan; no e-mail de 8/dez (admission@williams.edu) a Williams disse que internacionais NÃO devem mandar nenhum formulário ou documento de ajuda financeira agora. Só se for aceito a Williams manda as instruções, junto com a carta de admissão.",
      ingles: {
        regra: "obrigatorio",
        det: 120,
        comoLer: "competitivo, confirmar",
        texto: "Pedem inglês de alto nível. Dá para autodeclarar a nota na aplicação ou mandar print para admission@williams.edu. Sites de agências citam Duolingo ~120 como competitivo.",
        fonte: "https://www.williams.edu/admission-aid/apply/international/",
      },
      enviar: [],
      aviso: "Nada de bolsa agora; instruções só se for admitido.",
      planilha: {
        bolsaForm: "Nenhum agora: a Williams manda as instruções junto com a carta de admissão, só se você for aceito",
        bolsaPrazoTexto: "Nada agora (só se for admitido)",
        dependeCSS: "Não: internacional não manda nada de bolsa agora",
      },
      links: [
        { texto: "Bolsa para internacional", url: "https://www.williams.edu/admission-aid/financial-aid/international/" },
        { texto: "Prazos", url: "https://www.williams.edu/admission-aid/apply/deadlines/" },
        { texto: "Internacionais", url: "https://www.williams.edu/admission-aid/apply/international/" },
      ],
    },
    {
      id: "trinity",
      nome: "Trinity College",
      curto: "Trinity",
      aeroporto: "BDL",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision + nota de inglês (ou pedido de dispensa)" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS Profile (não foi estendido, mas atraso não é penalizado: mandar assim que voltar)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 130,
        comoLer: "faixa esperada",
        texto: "Esperam Duolingo 130 ou mais (IELTS 7, TOEFL 100). Quem está abaixo ainda pode aplicar, e eles recomendam muito fazer entrevista.",
        fonte: "https://www.trincoll.edu",
      },
      enviar: [
        "CSS Profile (obrigatório, sem alternativa; mandar assim que voltar, atraso não é penalizado)",
        "Entrevista (a Trinity recomenda muito)",
      ],
      info: ["Confirmado por e-mail em 8/dez (financialaidoffice@trincoll.edu): NÃO aceitam o ISFAA nem outro formulário alternativo, só o CSS Profile."],
      planilha: {
        bolsaForm: "CSS Profile (obrigatório, sem alternativa: não aceitam ISFAA)",
        bolsaPrazoTexto: "15/jan (não foi estendido, mas o atraso não é penalizado: mandar assim que o CSS voltar)",
      },
      links: [
        { texto: "Site", url: "https://www.trincoll.edu" },
      ],
    },
    {
      id: "davidson",
      nome: "Davidson College",
      curto: "Davidson",
      aeroporto: "CLT",
      prazos: [
        { data: "2027-01-10", tipo: "aplicacao", texto: "Regular Decision (sites dizem 10 ou 11/jan: mande até 9/jan)" },
        { data: "2027-01-10", tipo: "bolsa", texto: "Financial Verification Form + CSS (código 5150)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: null,
        comoLer: "sem nota publicada",
        texto: "Obrigatório e só OFICIAL: o Duolingo tem que ser compartilhado pelo dashboard da Duolingo. Não achei nota mínima.",
        fonte: "https://www.davidson.edu/admission-and-financial-aid/apply/international-applicants",
      },
      enviar: [
        "Financial Verification Form",
        "CSS Profile (código 5150)",
        "Vídeo de apresentação (opcional)",
      ],
      info: ["Aplicação grátis para internacional."],
      links: [
        { texto: "Internacionais", url: "https://www.davidson.edu/admission-and-financial-aid/apply/international-applicants" },
        { texto: "Calendário", url: "https://davidson.edu/admission-and-financial-aid/admission-aid-timeline" },
      ],
    },

    // ----------------------------- RESERVAS -----------------------------
    {
      id: "carleton",
      nome: "Carleton College",
      curto: "Carleton",
      aeroporto: "MSP",
      prazos: [{ data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision" }],
      enviar: ["Formulário de bolsa: confirmar no portal + Certification of Finances"],
      links: [{ texto: "Site", url: "https://www.carleton.edu" }],
    },
    {
      id: "skidmore",
      nome: "Skidmore College",
      curto: "Skidmore",
      aeroporto: "ALB",
      prazos: [
        { data: "2027-01-08", tipo: "aplicacao", texto: "Regular Decision (atenção: 8/jan, não 15/jan)" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS Profile" },
      ],
      enviar: ["CSS Profile"],
      links: [{ texto: "Site", url: "https://www.skidmore.edu" }],
    },
    {
      id: "denison",
      nome: "Denison University",
      curto: "Denison",
      aeroporto: "CMH",
      prazos: [{ data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision + CSS" }],
      enviar: ["CSS Profile"],
      info: ["O seguro-saúde não entra na bolsa."],
      links: [{ texto: "Site", url: "https://denison.edu" }],
    },
    {
      id: "princeton",
      nome: "Princeton University",
      curto: "Princeton",
      aeroporto: "EWR",
      prazos: [
        { data: "2027-01-01", tipo: "aplicacao", texto: "Regular Decision" },
        { data: "2027-01-08", tipo: "portfolio", texto: "Arts supplement de música" },
        { data: "2027-02-01", tipo: "bolsa", texto: "Formulário de ajuda da Princeton" },
      ],
      enviar: ["Formulário de ajuda próprio da Princeton (confirmar se pede CSS)", "Arts supplement até 8/jan"],
      links: [{ texto: "Site", url: "https://www.princeton.edu" }],
    },
    {
      id: "lynn",
      nome: "Lynn University",
      curto: "Lynn",
      aeroporto: "FLL",
      prazos: [],
      enviar: ["Confirmar o prazo da bolsa Presidential (só vale com ela)"],
      aviso: "Aplicação rolling: sem data fixa.",
      links: [{ texto: "Site", url: "https://www.lynn.edu" }],
    },
    {
      id: "holycross",
      nome: "College of the Holy Cross",
      curto: "Holy Cross",
      aeroporto: "BOS",
      prazos: [{ data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision + CSS + Certification of Finances" }],
      enviar: ["CSS Profile", "Certification of Finances"],
      links: [{ texto: "Site", url: "https://www.holycross.edu" }],
    },
    {
      id: "conncoll",
      nome: "Connecticut College",
      curto: "Conn College",
      aeroporto: "PVD",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS Profile (sem waiver)" },
      ],
      enviar: ["CSS Profile (não dão waiver)"],
      links: [{ texto: "Site", url: "https://www.conncoll.edu" }],
    },
    {
      id: "lafayette",
      nome: "Lafayette College",
      curto: "Lafayette",
      aeroporto: "ABE",
      prazos: [
        { data: "2027-01-05", tipo: "aplicacao", texto: "Regular Decision (é 5/jan, não 15/jan)" },
        { data: "2027-01-05", tipo: "bolsa", texto: "Documentos de ajuda (~5/jan)" },
      ],
      correcao: "A planilha dizia 15/jan. A página de internacionais da Lafayette diz que Regular Decision e ED II vencem em 5/jan.",
      ingles: {
        regra: "obrigatorio",
        det: 130,
        comoLer: "típico",
        texto: "Obrigatório. Costumam esperar Duolingo 130, TOEFL 100 ou IELTS 7.",
        fonte: "https://admissions.lafayette.edu/apply/international-students/",
      },
      enviar: ["CSS Profile (o formulário grátis só vale se a família pagar menos de US$ 20 mil)"],
      links: [{ texto: "Internacionais", url: "https://admissions.lafayette.edu/apply/international-students/" }],
    },
    {
      id: "vassar",
      nome: "Vassar College",
      curto: "Vassar",
      aeroporto: "JFK",
      prazos: [
        { data: "2027-01-01", tipo: "aplicacao", texto: "Regular Decision" },
        { data: "2027-02-01", tipo: "bolsa", texto: "CSS Profile (sem waiver)" },
      ],
      enviar: ["CSS Profile (sem waiver)"],
      links: [{ texto: "Site", url: "https://www.vassar.edu" }],
    },
    {
      id: "hamilton",
      nome: "Hamilton College",
      curto: "Hamilton",
      aeroporto: "SYR",
      prazos: [
        { data: "2027-01-04", tipo: "aplicacao", texto: "Regular Decision (uma página diz 6/jan)" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS + Certification of Finances" },
      ],
      enviar: ["CSS Profile", "Certification of Finances"],
      links: [{ texto: "Site", url: "https://www.hamilton.edu" }],
    },
    {
      id: "colby",
      nome: "Colby College",
      curto: "Colby",
      aeroporto: "PWM",
      prazos: [
        { data: "2027-01-05", tipo: "aplicacao", texto: "Regular Decision" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS Profile" },
      ],
      enviar: ["CSS Profile (ISFAA só se não conseguir a assinatura do banco no ISCOF)"],
      links: [{ texto: "Site", url: "https://www.colby.edu" }],
    },
    {
      id: "colgate",
      nome: "Colgate University",
      curto: "Colgate",
      aeroporto: "SYR",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision + entrevista InitialView/Vericant" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS Profile (pedir waiver)" },
      ],
      ingles: {
        regra: "obrigatorio",
        det: 130,
        comoLer: "nota esperada",
        texto: "Pedem Duolingo 130, TOEFL 4.5 ou IELTS 7 e não dispensam com SAT. Incentivam entrevista InitialView ou Vericant antes de 15/jan.",
        fonte: "https://colgate.edu/admission-aid/apply/international-applicants",
      },
      enviar: ["CSS Profile (dão waiver da taxa)", "Entrevista InitialView ou Vericant (antes de 15/jan)"],
      info: ["Aplicação grátis para internacional."],
      links: [{ texto: "Internacionais", url: "https://colgate.edu/admission-aid/apply/international-applicants" }],
    },
    {
      id: "wooster",
      nome: "College of Wooster",
      curto: "Wooster",
      aeroporto: "CAK",
      prazos: [{ data: "2027-02-15", tipo: "aplicacao", texto: "Regular Decision (última prioridade)" }],
      correcao: "Confirmado no site: para o outono de 2027, ED II 15/jan e Regular Decision 15/fev.",
      enviar: ["Wooster International Aid Form (grátis)"],
      aviso: "Bolsa parcial: sobraria muito para pagar.",
      links: [{ texto: "Internacionais", url: "https://wooster.edu/admissions/international/" }],
    },
    {
      id: "stolaf",
      nome: "St. Olaf College",
      curto: "St. Olaf",
      aeroporto: "MSP",
      prazos: [
        { data: "2027-01-15", tipo: "aplicacao", texto: "Regular Decision" },
        { data: "2027-01-15", tipo: "bolsa", texto: "CSS ou ISFAA/ISAFA (grátis)" },
      ],
      enviar: ["Music Scholarship: vídeo (veja a data na aba 1 da planilha)"],
      aviso: "A bolsa não cobre moradia e comida (~US$ 16 mil).",
      links: [{ texto: "Site", url: "https://www.stolaf.edu" }],
    },
  ],

  // Prazos que não são de uma faculdade só
  eventosGerais: [
    {
      data: "2026-12-11",
      tipo: "tarefa",
      texto: "Refazer o Duolingo (meta 120–130) a tempo dos prazos de janeiro",
      detalhe: "Seu 105 está abaixo do que Soka, Case Western, Kenyon, Union, Trinity, W&L e Richmond esperam. O resultado sai em uns 2 dias.",
    },
    {
      data: "2026-12-11",
      tipo: "tarefa",
      texto: "Mandar e-mail às faculdades que exigem CSS perguntando o que fazer com o CSS fora do ar",
      detalhe: "O College Board tirou o CSS Profile do ar em 27/nov depois de um ataque. Segundo a Reed (8/dez), o College Board espera que ele volte até o fim de dezembro. E-mails enviados em 8/dez: já responderam Reed, Brandeis, Union, Trinity, Williams e Rochester (veja a página de cada uma). Ainda faltam Grinnell (ED II, prioridade), Case Western e Richmond.",
    },
  ],

  // Links úteis para todas as faculdades
  linksGerais: [
    { texto: "Common App", url: "https://www.commonapp.org" },
    { texto: "CSS Profile (College Board)", url: "https://cssprofile.collegeboard.org" },
    { texto: "Duolingo English Test", url: "https://englishtest.duolingo.com" },
    { texto: "Notícia: CSS Profile fora do ar (Money)", url: "https://money.com/college-board-hack-css-profile/" },
  ],
};
