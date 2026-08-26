// src/db.js
//
// "Banco de dados" simples baseado em arquivo JSON.
// Fácil de abrir, inspecionar e editar na mão (data/activities.json).
// Se um dia a aplicação crescer muito (centenas de usuários simultâneos),
// vale migrar para um banco de verdade — mas para o tamanho de time
// atual isso é mais que suficiente e evita configurar banco externo.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DB_PATH = path.join(__dirname, "..", "data", "activities.json");

function readAll() {
  if (!fs.existsSync(DB_PATH)) return [];
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeAll(activities) {
  fs.writeFileSync(DB_PATH, JSON.stringify(activities, null, 2), "utf-8");
}

function getByBoard(board) {
  const all = readAll();
  return board ? all.filter((a) => a.board === board) : all;
}

function getById(id) {
  return readAll().find((a) => a.id === id) || null;
}

function create(data) {
  const activities = readAll();
  const now = new Date().toISOString();

  const activity = {
    id: crypto.randomUUID(),
    title: data.title,
    description: data.description || "",
    board: data.board,
    status: data.status || "nao_iniciada",
    dueDate: data.dueDate || null,
    manualPriority: data.manualPriority || null,
    assigneeName: data.assigneeName || null,
    position: activities.filter((a) => a.board === data.board).length,
    createdAt: now,
    updatedAt: now,
  };

  activities.push(activity);
  writeAll(activities);
  return activity;
}

function update(id, changes) {
  const activities = readAll();
  const index = activities.findIndex((a) => a.id === id);
  if (index === -1) return null;

  activities[index] = {
    ...activities[index],
    ...changes,
    updatedAt: new Date().toISOString(),
  };

  writeAll(activities);
  return activities[index];
}

function remove(id) {
  const activities = readAll();
  const filtered = activities.filter((a) => a.id !== id);
  writeAll(filtered);
  return filtered.length !== activities.length;
}

module.exports = { readAll, writeAll, getByBoard, getById, create, update, remove };
