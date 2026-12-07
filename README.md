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
| Universidades | As 34 faculdades com filtros e ordenação |
| Página de cada faculdade | O que enviar (checklist), prazos, inglês, links oficiais, suas notas, resumo e **tudo** o que a planilha tem sobre ela |
| Minhas inscrições | A tabela do artefato, com status editável e download em `.csv` (no celular vira cartões) |
| Meu Common App | A lista que você escolheu no Common App, conferida com o seu plano (veja abaixo) |
| Documentos | Lista-mestra que vale para todas (Common App, escola, cartas, inglês, bolsa, música, depois de aceito) |
| Perfil | Seus números, atividades, cartas e onde atualizar a nota do Duolingo |
| Dinheiro e dólar | Cotação do dólar ao vivo com conversor US$ ⇄ R$, aba 7 da planilha + orçamento |
| Plano C | Community colleges (aba 8) com o custo comparado ao seu orçamento (você pode mudar os valores) |
| Transferência | Aba 9 + plano para os 2 anos |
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
js/claude-ferramentas.js  o que o Claude sabe dos seus dados e o que ele pode mudar
js/claude.js          o chat com o Claude (botão "Falar com o Claude")
dados/planilha.js     GERADO pelo script a partir da planilha (não edite à mão)
dados/curadoria.js    escrito à mão: prazos com data, inglês, documentos, links (edite à vontade)
dados/perfil.js       seu perfil e a lista de documentos (edite à vontade)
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

## No celular

O site se ajusta à tela do celular: o menu vira um botão, as tabelas viram cartões e o chat ocupa
a tela inteira. Para abrir no celular, o site precisa estar num endereço da internet (veja
*Publicar no GitHub Pages* abaixo e o aviso sobre dados). Cada aparelho guarda os seus próprios dados:
use **Baixar backup** e **Restaurar de um backup** para levar tudo de um para o outro, e cole a chave
da API de novo no celular.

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
