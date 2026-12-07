// =====================================================================
// Tela: Anotações (notas livres) + backup dos seus dados
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  function lerNotas() { return AG.salvo.ler("anotacoes", "lista", []); }
  function gravarNotas(lista) { AG.salvo.escrever("anotacoes", "lista", lista.length ? lista : null); }

  function cartaoNota(nota, aoApagar) {
    const titulo = el("input", { type: "text", class: "nota-titulo-campo", value: nota.titulo || "", "aria-label": "Título da anotação", placeholder: "Título" });
    const texto = el("textarea", { class: "nota-area", rows: 6, "aria-label": "Texto da anotação", placeholder: "Escreva aqui…" });
    texto.value = nota.texto || "";
    const quando = el("span", { class: "nota-estado" }, nota.atualizada ? "Editada em " + new Date(nota.atualizada).toLocaleString("pt-BR") : "");
    const salvar = AG.depois(function () {
      const lista = lerNotas();
      const alvo = lista.filter(function (n) { return n.id === nota.id; })[0];
      if (!alvo) return;
      alvo.titulo = titulo.value;
      alvo.texto = texto.value;
      alvo.atualizada = Date.now();
      gravarNotas(lista);
      quando.textContent = "Salvo " + AG.ondeSalva();
    }, 500);
    titulo.addEventListener("input", salvar);
    texto.addEventListener("input", salvar);
    return el("article", { class: "nota-cartao" },
      titulo, texto,
      el("div", { class: "nota-rodape" }, quando,
        el("button", { type: "button", class: "botao-icone", onclick: function () {
          if (confirm("Apagar a anotação “" + (titulo.value || "sem título") + "”?")) aoApagar(nota.id);
        } }, "Apagar"))
    );
  }

  AG.telas.anotacoes = function (alvo) {
    alvo.appendChild(AG.cabecalhoPagina("Anotações",
      "Notas livres e as notas que você escreveu em cada faculdade. Tudo fica salvo " + AG.ondeSalva() + "."));

    const area = el("div", { class: "notas-grade" });
    function desenhar() {
      AG.limpar(area);
      const lista = lerNotas();
      if (!lista.length) area.appendChild(el("p", { class: "vazio" }, "Nenhuma anotação ainda. Use o botão “Nova anotação”."));
      lista.slice().reverse().forEach(function (n) {
        area.appendChild(cartaoNota(n, function (id) {
          gravarNotas(lerNotas().filter(function (x) { return x.id !== id; }));
          desenhar();
        }));
      });
    }
    const nova = el("button", { type: "button", class: "botao", onclick: function () {
      const lista = lerNotas();
      lista.push({ id: "n" + Date.now(), titulo: "", texto: "", atualizada: Date.now() });
      gravarNotas(lista);
      desenhar();
      const primeiro = area.querySelector(".nota-titulo-campo");
      if (primeiro) primeiro.focus();
    } }, "Nova anotação");

    alvo.appendChild(el("div", { class: "filtros" }, nova));
    alvo.appendChild(area);
    desenhar();

    // Notas de cada faculdade
    const porUni = AG.modelo.universidades.filter(function (u) { return AG.salvo.ler("notasUni", u.id, ""); });
    alvo.appendChild(AG.secao("Notas por faculdade",
      porUni.length ? el("ul", { class: "notas-uni" }, porUni.map(function (u) {
        return el("li", null, el("a", { href: "#/universidade/" + u.id }, u.nome), el("p", null, AG.salvo.ler("notasUni", u.id, "")));
      })) : el("p", { class: "vazio" }, "Quando você escrever na página de uma faculdade, a nota aparece aqui também.")));

    // Backup
    const arquivo = el("input", { type: "file", accept: "application/json,.json", class: "sr-only", id: "arquivo-backup" });
    arquivo.addEventListener("change", function () {
      const f = arquivo.files[0];
      if (!f) return;
      const leitor = new FileReader();
      leitor.onload = function () {
        try {
          AG.salvo.importar(String(leitor.result));
          AG.aviso("Backup restaurado.");
          AG.irPara(location.hash);
        } catch (e) {
          AG.aviso(e.message || "Não consegui ler esse arquivo.");
        }
      };
      leitor.readAsText(f);
    });
    alvo.appendChild(AG.secao("Backup dos seus dados",
      el("div", null,
        el("p", { class: "bloco-desc" }, AG.nuvem.ativa
          ? "Status, caixinhas marcadas e anotações ficam na nuvem e aparecem em todos os aparelhos. Mesmo assim, baixe um backup de vez em quando."
          : "Status, caixinhas marcadas e anotações ficam só neste navegador. Baixe um backup de vez em quando, e use-o para levar tudo para outro computador."),
        el("div", { class: "filtros" },
          el("button", { type: "button", class: "botao", onclick: function () {
            AG.baixarArquivo("ajudante-do-gustavo-backup-" + new Date().toISOString().slice(0, 10) + ".json", AG.salvo.exportar());
          } }, "Baixar backup"),
          el("label", { class: "botao botao-secundario", for: "arquivo-backup" }, "Restaurar de um backup"),
          arquivo,
          el("button", { type: "button", class: "botao botao-perigo", onclick: function () {
            const onde = AG.nuvem.ativa ? "na nuvem, em TODOS os aparelhos da família" : "neste navegador";
            if (confirm("Apagar TODOS os dados salvos " + onde + " (status, caixinhas e anotações)? Baixe um backup antes.")) {
              AG.salvo.apagarTudo();
              AG.aviso("Dados apagados.");
              AG.irPara(location.hash);
            }
          } }, "Apagar dados salvos")
        )
      )));
  };
})();
