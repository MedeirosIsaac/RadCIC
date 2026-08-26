// src/seed.js
// Popula data/activities.json com alguns exemplos para você testar o board.
// Rode com: npm run seed

const db = require("./db");

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

db.writeAll([]); // limpa antes de popular de novo

const seedData = [
  {
    title: "Publicar vaga de Analista Financeiro",
    board: "contratacoes",
    status: "nao_iniciada",
    dueDate: daysFromNow(10),
    assigneeName: "Maria Silva",
  },
  {
    title: "Entrevistas - Desenvolvedor Backend",
    board: "contratacoes",
    status: "fazendo",
    dueDate: daysFromNow(3),
    assigneeName: "Maria Silva",
  },
  {
    title: "Assinar contrato - novo estagiário",
    board: "contratacoes",
    status: "fazendo",
    dueDate: daysFromNow(1),
    assigneeName: "João Souza",
  },
  {
    title: "Onboarding concluído - Time de Vendas",
    board: "contratacoes",
    status: "concluida",
    dueDate: daysFromNow(-2),
  },
  {
    title: "Atualizar política interna de home office",
    board: "atividades_internas",
    status: "nao_iniciada",
    dueDate: null,
  },
  {
    title: "Revisão do plano de benefícios",
    board: "atividades_internas",
    status: "fazendo",
    dueDate: daysFromNow(7),
  },
];

seedData.forEach((item) => db.create(item));

console.log("Seed concluído:", db.readAll().length, "atividades criadas.");
