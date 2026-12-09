# Ajudante do Gustavo

Site pessoal para acompanhar a candidatura às universidades dos EUA (Common App, outono de 2027):
prazos com contagem regressiva, o que enviar para cada faculdade, inglês (Duolingo), bolsa,
plano C de community colleges e transferência. Junta a planilha **Lista_Final_Universidades_Gustavo**
(abas 0 a 9) e o artefato **Minhas inscrições – o que falta**.

É HTML, CSS e JavaScript puro: não precisa instalar nada nem rodar `npm`.

## Como abrir

- **Jeito mais rápido:** dê dois cliques no `index.html`.
- **No VS Code:** instale a extensão *Live Server* (o VS Code vai sugerir, porque ela está em
  `.vscode/extensions.json`), clique com o botão direito no `index.html` e escolha
  **Open with Live Server**. A página recarrega sozinha quando você salva um arquivo.

> Status, caixinhas marcadas e anotações ficam salvos **no navegador** (localStorage).
> Abrir pelo arquivo (`file://`) e pelo Live Server (`http://127.0.0.1:5500`) são "lugares"
> diferentes para o navegador, então escolha um jeito e use sempre ele. Para levar tudo para
> outro computador ou navegador, use **Anotações e backup → Baixar backup** e depois
> **Restaurar de um backup**.

## O que tem em cada tela

| Tela | O que mostra |
|---|---|
| Painel | Próximos prazos (como painel de embarque), estratégia de Early Decision, status das 20 do Common App, seu Duolingo comparado com cada faculdade, aviso do CSS Profile e sua lista de tarefas |
| Prazos | Linha do tempo de todos os prazos com data; marque como feito |
| Tarefas pedidas / Tarefas para o Gustavo | O que a Ana Paula pede para o Gustavo fazer (com faculdade e prazo, se quiser); ele marca quando terminar |
| Aprovações / Minhas mudanças | Só com o login ligado: o que a Ana Paula mudou, para o Gustavo aprovar ou recusar |
| Universidades | As faculdades com filtros e ordenação, e o botão **Adicionar universidade** |
| Mapa | Globo 3D (satélite ou mapa de ruas) com cada faculdade, as community colleges do Plano C, os aeroportos e as rotas desde Guarulhos; clique numa faculdade para ver distâncias, voos, o campus de perto em 3D e o link para o Google Earth. Precisa de internet |
| Página de cada faculdade | O que enviar (checklist), prazos, inglês, links oficiais, suas notas, resumo e **tudo** o que a planilha tem sobre ela |
| Minhas inscrições | A tabela do artefato, com status editável e download em `.csv` (no celular vira cartões) |
| Meu Common App | A lista que você escolheu no Common App, conferida com o seu plano (veja abaixo) |
| Documentos | Lista-mestra que vale para todas (Common App, escola, cartas, inglês, bolsa, música, depois de aceito) |
| Perfil | Seus números, atividades, cartas e onde atualizar a nota do Duolingo |
| Dinheiro e dólar | Cotação do dólar ao vivo com conversor US$ ⇄ R$, aba 7 da planilha + orçamento |
| Plano C | Community colleges (aba 8) com o custo comparado ao seu orçamento (você pode mudar os valores) |
| Transferência | Aba 9 + plano para os 2 anos + lista completa de quem dá bolsa (até 100%) para estrangeiro transferido, com caixinha "Vou aplicar" |
| Anotações e backup | Notas livres, notas de cada faculdade, backup |
| Planilhas originais | Cada aba da planilha do jeito que está, com filtro |
| Fontes | De onde veio cada informação |

## Pastas

```
index.html            página única (as telas trocam pelo # do endereço)
css/estilo.css        todo o visual (cores e letras no começo do arquivo, em :root)
js/base.js            ferramentas: criar elementos, datas, salvar no navegador
js/dados.js           junta planilha + curadoria + o que você salvou
js/ui.js              pedaços de interface reaproveitados (tabelas, caixinhas, etiquetas)
js/telas/*.js         uma tela por arquivo
js/app.js             menu e troca de telas
js/commonapp.js       lê a lista colada do Common App e confere com o seu plano
js/cambio.js          cotação do dólar ao vivo e o conversor US$ ⇄ R$
js/tarefas-pedidas.js tarefas que a Ana Paula pede ao Gustavo
js/nuvem.js           login, sincronização entre aparelhos e aprovações (Firebase)
config-nuvem.js       liga o login: o firebaseConfig e quem pode entrar
firestore.rules       regras de segurança para colar no Firebase
js/claude-ferramentas.js  o que o Claude sabe dos seus dados e o que ele pode mudar
js/claude.js          o chat com o Claude (botão "Falar com o Claude")
dados/planilha.js     GERADO pelo script a partir da planilha (não edite à mão)
dados/curadoria.js    escrito à mão: prazos com data, inglês, documentos, links (edite à vontade)
dados/perfil.js       seu perfil e a lista de documentos (edite à vontade)
dados/transferencia-bolsa.js  escrito à mão: 46 faculdades e se dão bolsa para estrangeiro transferido, com fontes oficiais (edite à vontade)
dados/adicionadas.js  escrito à mão: faculdades novas niveladas com as outras (uma linha em cada aba, notas, prazos, fontes)
dados/mapa.js         escrito à mão: coordenadas de cada faculdade, community college e aeroporto para o mapa (faculdade nova: ponha a dela aqui)
tipografia/           as fontes (Barlow Condensed e Public Sans), funcionam sem internet
ferramentas/          script que atualiza dados/planilha.js a partir da planilha
```

## Conversar com o Claude pelo site

O botão **Falar com o Claude** (canto de baixo, em todas as telas) abre um chat. O Claude vê tudo o
que está no site (planilha, prazos, status, notas, a lista do Common App) e pode **mudar** coisas:
status, itens do "o que enviar", prazos (adicionar, mudar a data, esconder), qualquer informação de
uma faculdade, o que ela pede de inglês, faculdades novas, tarefas, anotações e a sua nota do Duolingo.
Com a pesquisa na web ligada, ele confere no site oficial antes de mudar um prazo ou uma regra.

Exemplos: *"o que eu faço essa semana?"*, *"confira o prazo da Davidson e atualize"*,
*"adiciona a Carleton nas 20 com Regular Decision"*, *"marca a carta do professor da Grinnell como enviada"*.

Cada ação aparece no chat com um ✓, e a resposta que mudou algo ganha o botão
**Desfazer o que o Claude mudou nesta resposta**. Na página de cada faculdade, a seção
**Mudanças feitas pelo site** mostra cada ajuste com **Voltar ao original**.

**Para funcionar:**

1. Crie uma chave em [console.anthropic.com](https://console.anthropic.com/settings/keys) → *API Keys*.
   A API é paga à parte do plano do claude.ai (põe crédito no Console). Uma conversa curta custa
   alguns centavos de dólar; pesquisar na web custa um pouco mais.
2. No chat, clique em **Configurar**, cole a chave e salve.

A chave fica só neste navegador, guardada separada dos seus dados, e **não vai no backup**. Não use o
chat num computador que não é seu. O chat precisa de internet: a biblioteca oficial da Anthropic
(`@anthropic-ai/sdk`) é baixada na primeira mensagem. O modelo padrão é o Claude Opus 5.5; em
**Configurar** dá para trocar por um mais barato (Sonnet 5.5 ou Haiku 5.5) e desligar a pesquisa na web.

## Adicionar universidade (nivelada com as outras)

Na tela **Universidades**, clique em **+ Adicionar universidade** e escreva o nome. O site monta um
pedido para o Claude, que você pode ler e mudar antes de mandar. Com ele, o Claude pesquisa nos sites
oficiais e preenche **as mesmas colunas que as outras faculdades têm em cada aba da planilha**: ficha,
prioridade, clima, perfil de quem entra, Early Decision (se houver) e notas. Ele também coloca os prazos
com data, o inglês, o que enviar e os links.

As notas de 0 a 10 (chance com bolsa, bolsa, encaixe, infraestrutura) usam a mesma régua das outras:
o pedido mostra três faculdades da lista como exemplo. A **NOTA FINAL** é o site que calcula, com os
pesos da linha "PESOS" da aba 0 (hoje 55 chance, 20 bolsa, 25 encaixe). A faculdade entra no ranking
pela nota, logo antes da primeira que tem nota menor, e as de baixo descem uma posição. Ela entra como
reserva, a não ser que você peça para entrar nas 20.

O molde sai da própria planilha: se a planilha ganhar uma coluna nova, as próximas faculdades
adicionadas já vêm com ela. **Copiar o pedido** serve para colar no claude.ai, se preferir. Uma
faculdade adicionada só com o básico ganha, na página dela, o botão **Nivelar com as outras**.

## Meu Common App

O Common App não tem uma conexão oficial para outros sites lerem a sua conta (e você não deve dar a
sua senha para nenhum site). Então o caminho é copiar e colar:

1. Em [apply.commonapp.org](https://apply.commonapp.org), abra **My Colleges** (ou o Dashboard).
2. `Ctrl+A`, `Ctrl+C`.
3. No site, tela **Meu Common App**, cole e clique em **Ler minha lista**.

O site reconhece as faculdades e o plano de cada uma, e avisa:

- faculdade das suas 20 que não está no Common App, ou reserva que está lá;
- mais de 20 faculdades (o limite do Common App);
- Early Decision em mais de uma faculdade;
- plano diferente do seu (o seu plano vem da coluna *Prazo* da aba *Minhas inscrições*);
- prazo em menos de 7 dias com a aplicação ainda não enviada.

Se ele ler algo errado, corrija na própria lista ou cole o texto no chat e peça ao Claude. O botão
**Pedir ao Claude para revisar** pede uma análise completa. O site e o Claude **nunca mudam nada
no Common App**: eles dizem o que mudar, e quem muda é você.

## Dólar agora

Na tela **Dinheiro e dólar**, digite um valor em dólar ou em real e o outro lado aparece na hora.
A cotação vem da AwesomeAPI, que é grátis e não pede cadastro, e se atualiza sozinha a cada minuto.
A própria fonte muda a cada poucos minutos. Escolha qual dólar usar:

- **Comercial**: o dólar do jornal. Serve para ter uma ideia do valor.
- **Turismo**: o que a casa de câmbio cobra para vender dólar em espécie.
- **Cartão internacional**: o que sai na fatura, ou seja, o dólar comercial mais a taxa do banco
  (spread) e o IOF de 3,5%. A taxa do banco você ajusta. Se o governo mudar o IOF, troque `IOF_CARTAO`
  em `js/cambio.js`.

Sem internet, o site usa a última cotação que deu certo e avisa. O Claude do chat também vê a
cotação, então dá para pedir “quanto dá US$ 90 em reais no cartão?”.

## Login e sincronização (você e a Ana Paula)

Com o login ligado, o site pede quem está entrando (**Gustavo** ou **Ana Paula**) e a senha. Tudo o
que alguém marca (status, caixinhas, prazos feitos, notas, tarefas, Common App, faculdades novas)
vai para a nuvem e aparece **na hora** nos outros aparelhos.

**Aprovações:** o que a Ana Paula muda já vale no site e vira um aviso para o Gustavo, como
"Ana Paula marcou como feito “CSS Profile” na Grinnell". Na tela **Aprovações**, **Aprovar** mantém
a mudança e **Recusar** volta ao que era antes. Ela acompanha os pedidos dela em **Minhas mudanças**.
Se ela escrever uma nota aos poucos, o pedido é um só, com o texto final. O aviso chega com o site
aberto, mesmo em outra aba (ligue **Avisos do navegador** na tela Aprovações). Com o site fechado,
os pedidos esperam e o número aparece no menu quando você abrir.

O login usa o **Firebase**, um serviço do Google que é de graça neste tamanho. As senhas ficam no
Firebase, nunca no código. Para ligar (uns 15 minutos, uma vez só):

1. Entre em [console.firebase.google.com](https://console.firebase.google.com) com sua conta Google
   e crie um projeto. O Google Analytics pode ficar desligado.
2. No projeto, adicione um app **Web** (ícone `</>`). Ele mostra um `firebaseConfig = { apiKey: …, … }`.
   Copie esse objeto para `config-nuvem.js`, no lugar de `firebase: null`.
3. **Authentication → Método de login**: ative **E-mail/senha**.
4. **Authentication → Usuários → Adicionar usuário**: crie os dois logins com os e-mails de
   `config-nuvem.js` (`gustavo.ajudante@example.com` e `anapaula.ajudante@example.com`) e as senhas
   que vocês quiserem. O Firebase exige **pelo menos 6 caracteres**, então "123" não serve.
   Os e-mails são inventados de propósito: o site nunca manda e-mail.
5. **Firestore Database → Criar banco de dados**, no modo de produção (a região de São Paulo,
   `southamerica-east1`, é a mais perto). Depois, em **Regras**, apague o que estiver lá, cole o
   conteúdo de `firestore.rules` e clique em **Publicar**. São essas regras que deixam só vocês
   dois lerem e mudarem os dados.
6. Mande para o GitHub (`config-nuvem.js` pode ir: ele não tem senha).
7. **Primeiro login:** entre como Gustavo **no computador onde estão os seus dados**. A nuvem
   está vazia, então o site manda tudo o que já está nele. Depois entre nos outros aparelhos.

Use o endereço do GitHub Pages (ou o Live Server do VS Code). Abrindo o `index.html` direto do
disco, o login pode não funcionar. Se mudar os e-mails, mude em `config-nuvem.js` **e** em
`firestore.rules`. Para trocar uma senha, use o console do Firebase (Authentication → Usuários).

**Tarefas pedidas:** em **Tarefas para o Gustavo** a Ana Paula escreve o que ele precisa fazer
("dar uma olhada no site de bolsa da Grinnell"), pode escolher a faculdade e um prazo. O Gustavo vê
as tarefas no painel, na página da faculdade e em **Tarefas pedidas**, com o número no menu. Ele
recebe um aviso quando chega uma tarefa nova e ela recebe um aviso quando ele marca como feita.
Essas tarefas não passam pela aprovação. No chat, dá para pedir: *"pede pro Gustavo ver a Pomona até sexta"*.

Ficam só no aparelho: os filtros das telas, as preferências do conversor de dólar, a conversa e a
chave da API do Claude. **O login não esconde a pasta `dados/`:** a planilha publicada no GitHub
Pages continua aberta para quem tiver o endereço (veja *Publicar no GitHub Pages*).

## No celular

O site se ajusta à tela do celular: o menu vira um botão, as tabelas viram cartões e o chat ocupa
a tela inteira. Para abrir no celular, o site precisa estar num endereço da internet (veja
*Publicar no GitHub Pages* abaixo e o aviso sobre dados). Com o login ligado, tudo sincroniza
sozinho. Sem o login, cada aparelho guarda os seus próprios dados: use **Baixar backup** e
**Restaurar de um backup** para levar tudo de um para o outro. A chave da API do Claude precisa ser
colada em cada aparelho.

## Como atualizar os dados

**Mudou algo na planilha do Google Sheets?**

1. No Sheets: *Arquivo → Fazer download → Microsoft Excel (.xlsx)*.
2. Salve como `ferramentas/fontes/Lista_Final_Universidades_Gustavo.xlsx` (substitua o antigo).
3. No terminal do VS Code, dentro da pasta do projeto:
   ```
   pip install openpyxl
   python ferramentas/gerar_planilha.py
   ```
4. Recarregue o site.

**Um prazo mudou ou quer adicionar um?** Edite `dados/curadoria.js`. Cada faculdade tem uma lista
`prazos` com `data` no formato `AAAA-MM-DD`, `tipo` e `texto`. O painel e a linha do tempo usam isso.

**Refez o Duolingo?** Vá em *Perfil* e salve a nota nova: todas as comparações se atualizam.
Para deixar a nota fixa no código, mude `seuDuolingo` em `dados/curadoria.js`.

**Criar uma tela nova:** crie `js/telas/minha-tela.js` com
`AG.telas.minhaTela = function (alvo, params) { ... }`, coloque o `<script>` no `index.html`
e adicione o item no `MENU` do `js/app.js`.

**Testar outra data:** abra `index.html?hoje=2027-01-03` para ver como o painel fica nesse dia.

## Publicar no GitHub Pages (opcional)

Dá para colocar em `zampiron.github.io` como fez com o portfólio. **Antes**, lembre que tudo
em `dados/` fica público: a planilha tem renda da família, notas e estratégia. Prefira um
repositório privado ou apague essas informações antes de publicar. A chave da API **nunca** vai
para o GitHub: ela fica só no navegador de quem colou.

## Fontes e avisos

- Planilha: pesquisa de 29/nov/2026. Inglês e alguns prazos: pesquisa de 7/dez/2026 nos sites
  oficiais. Quando um site oficial discordava da planilha (Williams 4/jan, Brandeis 2/jan,
  Lafayette 5/jan), ficou a data do site, e a página da faculdade mostra um aviso.
- O CSS Profile saiu do ar em 27/nov/2026 depois de um ataque ao College Board. Confira se já
  voltou em cssprofile.collegeboard.org.
- Chances e custos são estimativas. Confirme sempre no portal de cada faculdade.

Fontes tipográficas: Barlow Condensed e Public Sans, licença SIL Open Font License
(arquivos em `tipografia/`).
