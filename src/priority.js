// src/priority.js
//
// Regra de negócio (a mesma definida no planejamento):
// - Faltando 3 dias ou menos para o prazo -> "importante"
// - Faltando 1 dia ou menos para o prazo   -> "urgente"
// - Atividades "concluida" não são reclassificadas.
// - Atividades sem `dueDate` ficam como "nenhuma" até serem
//   classificadas manualmente ou ganharem uma data.

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysBetween(dueDate, today = new Date()) {
  const ONE_DAY = 1000 * 60 * 60 * 24;
  return Math.round((startOfDay(dueDate) - startOfDay(today)) / ONE_DAY);
}

/**
 * Calcula a prioridade "automática" com base na data de vencimento.
 * Retorna null se não houver nada a calcular (sem data, ou já concluída).
 */
function calculateAutoPriority(activity, today = new Date()) {
  if (!activity.dueDate) return null;
  if (activity.status === "concluida") return null;

  const daysLeft = daysBetween(activity.dueDate, today);

  if (daysLeft <= 1) return "urgente";
  if (daysLeft <= 3) return "importante";
  return "normal";
}

/**
 * Prioridade "efetiva" de uma atividade, considerando:
 * 1. Se tem prioridade manual definida -> usa ela (trava o automático)
 * 2. Senão, calcula pela data
 * 3. Sem data e sem prioridade manual -> "nenhuma"
 */
function getEffectivePriority(activity, today = new Date()) {
  if (activity.manualPriority) return activity.manualPriority;
  const auto = calculateAutoPriority(activity, today);
  return auto || "nenhuma";
}

function isOverdue(activity, today = new Date()) {
  if (!activity.dueDate || activity.status === "concluida") return false;
  return startOfDay(activity.dueDate) < startOfDay(today);
}

const PRIORITY_LABEL = {
  nenhuma: "Sem prioridade",
  normal: "Normal",
  importante: "Importante",
  urgente: "Urgente",
};

const STATUS_LABEL = {
  nao_iniciada: "Não Iniciada",
  fazendo: "Fazendo",
  concluida: "Concluída",
};

module.exports = {
  calculateAutoPriority,
  getEffectivePriority,
  isOverdue,
  daysBetween,
  PRIORITY_LABEL,
  STATUS_LABEL,
};
