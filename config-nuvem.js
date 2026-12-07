// =====================================================================
// config-nuvem.js — login e sincronização (Firebase)
// ---------------------------------------------------------------------
// Enquanto "firebase" estiver null, o site funciona sem login e guarda
// tudo só neste navegador (como antes).
//
// Para ligar: siga o passo a passo do README ("Login e sincronização"),
// e cole aqui o firebaseConfig que o console do Firebase mostra.
// Esses dados podem ficar no GitHub: quem protege os seus dados são as
// senhas e as regras do Firestore (firestore.rules), não este arquivo.
// As senhas NUNCA ficam aqui: você cria cada login no console do Firebase.
// =====================================================================
window.CONFIG_NUVEM = {
  firebase: {
    apiKey: "AIzaSyBDV3n_jMvLAChJXUnMy23vJ9cvjBXTMV4",
    authDomain: "ajudante-do-gustavo.firebaseapp.com",
    projectId: "ajudante-do-gustavo",
    storageBucket: "ajudante-do-gustavo.firebasestorage.app",
    messagingSenderId: "41826669368",
    appId: "1:41826669368:web:89ccea4689064a63c5a7cd",
  },

  // Quem pode entrar. O e-mail é o login criado no Firebase (pode ser
  // inventado: o site nunca manda e-mail para ele). Quem tem
  // aprova: true recebe os avisos e aprova o que os outros mudam.
  usuarios: [
    { id: "gustavo", nome: "Gustavo", email: "gustavo.ajudante@example.com", aprova: true },
    { id: "mae", nome: "Ana Paula", email: "anapaula.ajudante@example.com" },
  ],
};
