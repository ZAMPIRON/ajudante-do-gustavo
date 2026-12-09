// =====================================================================
// Tela: Tarefas pedidas (a Ana Paula pede, o Gustavo faz)
// #/tarefas ou #/tarefas/<id da faculdade> (já escolhe a faculdade)
// =====================================================================
(function () {
  "use strict";

  const AG = window.AG;
  const el = AG.el;

  AG.telas.tarefas = function (alvo, params) {
    const quem = AG.nuvem && AG.nuvem.usuario ? AG.nuvem.usuario() : null;
    const ehGustavo = !quem || quem.aprova;
    const todas = AG.tarefasPedidas.todas();
    const pendentes = todas.filter(function (t) { return !t.feita; });
    const feitas = todas.filter(function (t) { return t.feita; });

    alvo.appendChild(AG.cabecalhoPagina(ehGustavo ? "Tarefas pedidas" : "Tarefas para o Gustavo",
      ehGustavo
        ? "O que a Ana Paula pediu para você fazer. Marque quando terminar ou clique em Responder para mandar uma mensagem: ela recebe um aviso."
        : "Escreva o que o Gustavo precisa fazer. Ele recebe um aviso, e você vê aqui quando ele marcar como feita ou responder."));

    alvo.appendChild(AG.secao(ehGustavo ? "Para fazer" : "Esperando o Gustavo",
      AG.listaTarefasPedidas(pendentes, { vazio: ehGustavo ? "Nada pedido agora." : "Nenhuma tarefa aberta." })));

    alvo.appendChild(AG.secao(ehGustavo ? "Adicionar uma tarefa" : "Pedir uma tarefa",
      el("div", { class: "quadro tarefa-pedida-quadro" }, AG.formTarefaPedida(params && params[0]))));

    if (feitas.length) alvo.appendChild(AG.secao("Feitas", AG.listaTarefasPedidas(feitas.slice(0, 50))));
  };
})();
