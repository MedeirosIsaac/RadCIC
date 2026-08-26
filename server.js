// server.js
const express = require("express");
const path = require("path");
const db = require("./src/db");
const { getEffectivePriority, isOverdue } = require("./src/priority");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Enriquece a atividade com a prioridade calculada e o status de atraso
// antes de mandar pro front. O front não precisa saber calcular nada.
function enrich(activity) {
  return {
    ...activity,
    priority: getEffectivePriority(activity),
    overdue: isOverdue(activity),
  };
}

// GET /api/activities?board=contratacoes
app.get("/api/activities", (req, res) => {
  const { board } = req.query;
  const activities = db.getByBoard(board).map(enrich);
  res.json(activities);
});

// POST /api/activities
app.post("/api/activities", (req, res) => {
  const { title, board } = req.body;
  if (!title || !board) {
    return res.status(400).json({ error: "Campos obrigatórios: title, board" });
  }
  const activity = db.create(req.body);
  res.status(201).json(enrich(activity));
});

// PATCH /api/activities/:id
// Usado tanto para mover cards entre colunas (status) quanto edição geral.
app.patch("/api/activities/:id", (req, res) => {
  const existing = db.getById(req.params.id);
  if (!existing) return res.status(404).json({ error: "Não encontrada" });

  const changes = { ...req.body };

  // Se o front mandou uma prioridade explicitamente, isso vira uma
  // prioridade MANUAL (trava o cálculo automático por data).
  if (changes.priority !== undefined) {
    changes.manualPriority = changes.priority === "auto" ? null : changes.priority;
    delete changes.priority;
  }

  const updated = db.update(req.params.id, changes);
  res.json(enrich(updated));
});

// DELETE /api/activities/:id
app.delete("/api/activities/:id", (req, res) => {
  const ok = db.remove(req.params.id);
  if (!ok) return res.status(404).json({ error: "Não encontrada" });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Kanban rodando em http://localhost:${PORT}`);
});
