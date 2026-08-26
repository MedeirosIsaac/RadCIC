const STATUS_LIST = ["nao_iniciada", "fazendo", "concluida"];

const state = {
  activeBoard: "contratacoes",
  activities: [],
};

// ============ Utilidades de data ============

function daysUntil(dueDateStr) {
  if (!dueDateStr) return null;
  const due = new Date(dueDateStr);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

function formatDate(dueDateStr) {
  if (!dueDateStr) return null;
  const date = new Date(dueDateStr);
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

// ============ Chamadas à API ============

async function fetchActivities(board) {
  const res = await fetch(`/api/activities?board=${board}`);
  return res.json();
}

async function createActivity(data) {
  const res = await fetch("/api/activities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

async function updateActivity(id, changes) {
  const res = await fetch(`/api/activities/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  return res.json();
}

async function deleteActivity(id) {
  await fetch(`/api/activities/${id}`, { method: "DELETE" });
}

// ============ Renderização ============

function renderBoard() {
  STATUS_LIST.forEach((status) => {
    const container = document.getElementById(`col-${status}`);
    container.innerHTML = "";

    const items = state.activities.filter((a) => a.status === status);
    document.getElementById(`count-${status}`).textContent = items.length;

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "column-empty";
      empty.textContent = "Nenhuma atividade";
      container.appendChild(empty);
      return;
    }

    items.forEach((activity) => {
      container.appendChild(renderCard(activity));
    });
  });
}

function renderCard(activity) {
  const card = document.createElement("div");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = activity.id;

  const daysLeft = daysUntil(activity.dueDate);
  const priorityLabel = {
    urgente: "Urgente",
    importante: "Importante",
    normal: "Normal",
    nenhuma: "Sem data",
  }[activity.priority];

  card.innerHTML = `
    <div class="card-top">
      <div class="card-title"></div>
      <span class="priority-dot ${activity.priority}"></span>
    </div>
    ${activity.description ? `<p class="card-description"></p>` : ""}
    <div class="card-bottom">
      <span class="badge-slot"></span>
      <span class="due-date"></span>
    </div>
    ${activity.assigneeName ? `<div class="card-assignee"></div>` : ""}
  `;

  // Usar textContent (em vez de montar HTML com template string) para
  // título/descrição/responsável evita problemas com caracteres especiais.
  card.querySelector(".card-title").textContent = activity.title;
  if (activity.description) {
    card.querySelector(".card-description").textContent = activity.description;
  }
  if (activity.assigneeName) {
    card.querySelector(".card-assignee").textContent = activity.assigneeName;
  }

  const badgeSlot = card.querySelector(".badge-slot");
  if (activity.priority !== "normal") {
    const badge = document.createElement("span");
    badge.className = `badge ${activity.priority}`;
    badge.textContent = activity.overdue ? "Atrasada" : priorityLabel;
    badgeSlot.appendChild(badge);
  }

  const dueEl = card.querySelector(".due-date");
  if (activity.dueDate) {
    dueEl.textContent = formatDate(activity.dueDate);
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 3) {
      const soon = document.createElement("span");
      soon.className = "soon";
      soon.textContent = ` · ${daysLeft === 0 ? "hoje" : daysLeft + "d"}`;
      dueEl.appendChild(soon);
    }
  } else {
    dueEl.innerHTML = `<span class="none">sem prazo</span>`;
  }

  // Clique abre o modal de edição
  card.addEventListener("click", () => openModal(activity));

  // Drag and drop nativo do HTML5
  card.addEventListener("dragstart", () => {
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });

  return card;
}

// ============ Drag and drop entre colunas ============

function setupDropZones() {
  STATUS_LIST.forEach((status) => {
    const zone = document.getElementById(`col-${status}`);

    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
      zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", async (e) => {
      e.preventDefault();
      zone.classList.remove("drag-over");

      const draggingCard = document.querySelector(".card.dragging");
      if (!draggingCard) return;

      const id = draggingCard.dataset.id;
      const activity = state.activities.find((a) => a.id === id);
      if (!activity || activity.status === status) return;

      // Atualização otimista: já reflete na UI antes da resposta da API
      activity.status = status;
      renderBoard();

      await updateActivity(id, { status });
      await loadBoard();
    });
  });
}

// ============ Abas ============

function setupTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.activeBoard = tab.dataset.board;
      loadBoard();
    });
  });
}

// ============ Modal (criar / editar) ============

const overlay = document.getElementById("modalOverlay");
const form = document.getElementById("activityForm");

function openModal(activity = null) {
  form.reset();
  document.getElementById("activityId").value = activity ? activity.id : "";
  document.getElementById("modalTitle").textContent = activity ? "Editar atividade" : "Nova atividade";
  document.getElementById("deleteBtn").style.display = activity ? "inline-block" : "none";

  if (activity) {
    document.getElementById("fieldTitle").value = activity.title;
    document.getElementById("fieldDescription").value = activity.description || "";
    document.getElementById("fieldAssignee").value = activity.assigneeName || "";
    document.getElementById("fieldDueDate").value = activity.dueDate
      ? activity.dueDate.slice(0, 10)
      : "";
    document.getElementById("fieldPriority").value = activity.manualPriority || "auto";
  }

  overlay.classList.add("open");
}

function closeModal() {
  overlay.classList.remove("open");
}

document.getElementById("newActivityBtn").addEventListener("click", () => openModal());
document.getElementById("cancelBtn").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("activityId").value;
  const payload = {
    title: document.getElementById("fieldTitle").value.trim(),
    description: document.getElementById("fieldDescription").value.trim(),
    assigneeName: document.getElementById("fieldAssignee").value.trim() || null,
    dueDate: document.getElementById("fieldDueDate").value || null,
    priority: document.getElementById("fieldPriority").value,
  };

  if (id) {
    await updateActivity(id, payload);
  } else {
    payload.board = state.activeBoard;
    await createActivity(payload);
  }

  closeModal();
  await loadBoard();
});

document.getElementById("deleteBtn").addEventListener("click", async () => {
  const id = document.getElementById("activityId").value;
  if (!id) return;
  if (!confirm("Excluir esta atividade?")) return;
  await deleteActivity(id);
  closeModal();
  await loadBoard();
});

// ============ Carregamento inicial ============

async function loadBoard() {
  state.activities = await fetchActivities(state.activeBoard);
  renderBoard();
}

setupTabs();
setupDropZones();
loadBoard();
