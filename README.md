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
| Minhas inscrições | A tabela do artefato, com status editável e download em `.csv` |
| Documentos | Lista-mestra que vale para todas (Common App, escola, cartas, inglês, bolsa, música, depois de aceito) |
| Perfil | Seus números, atividades, cartas e onde atualizar a nota do Duolingo |
| Dinheiro | Aba 7 da planilha + orçamento |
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
dados/planilha.js     GERADO pelo script a partir da planilha (não edite à mão)
dados/curadoria.js    escrito à mão: prazos com data, inglês, documentos, links (edite à vontade)
dados/perfil.js       seu perfil e a lista de documentos (edite à vontade)
tipografia/           as fontes (Barlow Condensed e Public Sans), funcionam sem internet
ferramentas/          script que atualiza dados/planilha.js a partir da planilha
```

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
repositório privado ou apague essas informações antes de publicar.

## Fontes e avisos

- Planilha: pesquisa de 29/nov/2026. Inglês e alguns prazos: pesquisa de 7/dez/2026 nos sites
  oficiais. Quando um site oficial discordava da planilha (Williams 4/jan, Brandeis 2/jan,
  Lafayette 5/jan), ficou a data do site, e a página da faculdade mostra um aviso.
- O CSS Profile saiu do ar em 27/nov/2026 depois de um ataque ao College Board. Confira se já
  voltou em cssprofile.collegeboard.org.
- Chances e custos são estimativas. Confirme sempre no portal de cada faculdade.

Fontes tipográficas: Barlow Condensed e Public Sans, licença SIL Open Font License
(arquivos em `tipografia/`).
