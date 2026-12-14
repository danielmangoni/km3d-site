// Configuração pública do Firebase (não é senha: pode ficar no site).
// Copie do console do Firebase: Configurações do projeto > Seus apps > App da Web > Configuração.
export const firebaseConfig = {
  apiKey: "AIzaSyDRB-pehSjppcOqYPbpqcviRsUmYRFRyks",
  authDomain: "km3d-curso.firebaseapp.com",
  projectId: "km3d-curso",
  appId: "1:552692999770:web:a15948a48433f8b4235a63"
};
// Cursos do site. Cada um fica no Firestore em cursos/<id>, campo "html" (publicado pelo admin).
export const CURSOS = [
  { id: "x2d", titulo: "Curso prático de impressão 3D", resumo: "21 aulas curtas na Bambu Lab X2D: primeira camada, resistência, suportes, materiais, duas cores, encaixes e acabamento." },
  { id: "pintura", titulo: "Curso de pintura de peças 3D", resumo: "20 aulas do primer ao aerógrafo: preparo, wash, pincel seco, metais, rostos, action figures e verniz." }
];
// Avaliação por foto (Cloudflare Worker em /worker). Vazio = botão "Avaliar minha peça" escondido.
// Depois de publicar o Worker, cole aqui o endereço dele, ex.: "https://km3d-avaliador.SEU-USUARIO.workers.dev".
export const AVALIADOR = "https://km3d-avaliador.daniel-mangoni.workers.dev";
export const SDK = "https://www.gstatic.com/firebasejs/13.5.0";
