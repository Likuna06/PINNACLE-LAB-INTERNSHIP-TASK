/* =====================================================
   TASKY UPGRADED APP.JS
   Same UI + AI Features + PDF Report + Search
   ===================================================== */

/* ---------------- STATE ---------------- */
let tasks = [];
let currentFilter = "all";
let currentCatFilter = "all";
let editingId = null;

/* ---------------- INIT ---------------- */
window.onload = function () {
  loadTasks();
  updateDate();
  createExtraControls();
  renderTasks();
  updateStats();
  setupInputListeners();
};

/* ---------------- DATE ---------------- */
function updateDate() {
  const el = document.getElementById("headerDate");
  if (!el) return;

  const now = new Date();
  el.textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/* ---------------- STORAGE ---------------- */
function saveTasks() {
  localStorage.setItem("tasky_tasks", JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem("tasky_tasks");
  tasks = saved ? JSON.parse(saved) : [];
}

/* ---------------- CREATE EXTRA CONTROLS ---------------- */
/* No CSS file touched. Inject minimal inline styles */
function createExtraControls() {
  const inputCard = document.querySelector(".input-card");
  if (!inputCard) return;

  const extra = document.createElement("div");
  extra.innerHTML = `
    <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
      <input id="searchInput" placeholder="Search tasks..."
        style="flex:1;min-width:180px;padding:10px 12px;border-radius:10px;border:none;outline:none;background:#1f2430;color:white;">
        
      <button onclick="generateAITasks()"
        style="padding:10px 14px;border:none;border-radius:10px;background:#7c5cff;color:white;cursor:pointer;">
        ✨ AI Breakdown
      </button>

      <button onclick="generatePDFReport()"
        style="padding:10px 14px;border:none;border-radius:10px;background:#1ea672;color:white;cursor:pointer;">
        📄 PDF Report
      </button>
    </div>
  `;

  inputCard.appendChild(extra);

  document.getElementById("searchInput").addEventListener("input", renderTasks);
}

/* ---------------- ADD TASK ---------------- */
function addTask() {
  const input = document.getElementById("taskInput");
  const catSelect = document.getElementById("categorySelect");

  const text = input.value.trim();
  if (!text) return;

  let category = smartPriority(text, catSelect.value);

  const task = {
    id: Date.now().toString(),
    text: text,
    category: category,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(task);

  saveTasks();
  renderTasks();
  updateStats();

  input.value = "";
}

/* ---------------- SMART PRIORITY ---------------- */
function smartPriority(text, fallback) {
  const t = text.toLowerCase();

  const urgentWords = [
    "urgent",
    "deadline",
    "tomorrow",
    "exam",
    "interview",
    "submit",
  ];

  for (let word of urgentWords) {
    if (t.includes(word)) return "urgent";
  }

  if (t.includes("study") || t.includes("learn")) return "learning";
  if (t.includes("office") || t.includes("project")) return "work";

  return fallback;
}

/* ---------------- AI BREAKDOWN ---------------- */
function generateAITasks() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (!text) {
    alert("Type a main task first.");
    return;
  }

  const subtasks = fakeAI(text);

  subtasks.reverse().forEach((item) => {
    tasks.unshift({
      id: Date.now().toString() + Math.random(),
      text: item,
      category: "general",
      completed: false,
      createdAt: new Date().toISOString(),
    });
  });

  saveTasks();
  renderTasks();
  updateStats();

  input.value = "";
}

/* Simulated AI */
function fakeAI(mainTask) {
  const t = mainTask.toLowerCase();

  if (t.includes("interview")) {
    return [
      "Revise DSA concepts",
      "Practice coding questions",
      "Mock interview practice",
      "Update resume",
    ];
  }

  if (t.includes("website")) {
    return [
      "Plan website sections",
      "Create homepage UI",
      "Add projects section",
      "Deploy website",
    ];
  }

  if (t.includes("exam")) {
    return [
      "Collect syllabus",
      "Revise notes",
      "Solve previous papers",
      "Final revision",
    ];
  }

  return [
    `Research ${mainTask}`,
    `Plan ${mainTask}`,
    `Execute ${mainTask}`,
    `Complete ${mainTask}`,
  ];
}

/* ---------------- TOGGLE ---------------- */
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  task.completed = !task.completed;

  saveTasks();
  renderTasks();
  updateStats();
}

/* ---------------- DELETE ---------------- */
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);

  saveTasks();
  renderTasks();
  updateStats();
}

/* ---------------- EDIT ---------------- */
function startEdit(id) {
  editingId = id;
  renderTasks();
}

function saveEdit(id) {
  const input = document.getElementById("edit-" + id);
  if (!input) return;

  const value = input.value.trim();
  if (!value) return;

  const task = tasks.find((t) => t.id === id);
  if (task) task.text = value;

  editingId = null;

  saveTasks();
  renderTasks();
}

function cancelEdit() {
  editingId = null;
  renderTasks();
}

/* ---------------- FILTER ---------------- */
function setFilter(filter, btn) {
  currentFilter = filter;

  document.querySelectorAll(".tab[data-filter]").forEach((b) => {
    b.classList.remove("active");
  });

  btn.classList.add("active");
  renderTasks();
}

function setCatFilter(cat, btn) {
  currentCatFilter = cat;

  document.querySelectorAll(".cat-pill").forEach((b) => {
    b.classList.remove("active");
  });

  btn.classList.add("active");
  renderTasks();
}

/* ---------------- CLEAR COMPLETED ---------------- */
function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);

  saveTasks();
  renderTasks();
  updateStats();
}

/* ---------------- SEARCH + FILTER ---------------- */
function getFilteredTasks() {
  const search =
    document.getElementById("searchInput")?.value.toLowerCase() || "";

  return tasks.filter((t) => {
    const statusMatch =
      currentFilter === "all" ||
      (currentFilter === "active" && !t.completed) ||
      (currentFilter === "completed" && t.completed);

    const catMatch =
      currentCatFilter === "all" || t.category === currentCatFilter;

    const searchMatch = t.text.toLowerCase().includes(search);

    return statusMatch && catMatch && searchMatch;
  });
}

/* ---------------- RENDER ---------------- */
function renderTasks() {
  const list = document.getElementById("taskList");
  if (!list) return;

  const filtered = getFilteredTasks();

  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🗒️</div>
        <p>No tasks found.</p>
      </div>
    `;
    return;
  }

  filtered.forEach((task) => {
    const item = document.createElement("div");

    item.className =
      "task-item" + (task.completed ? " completed" : "");

    const isEditing = editingId === task.id;

    item.innerHTML = `
      <div class="task-check ${
        task.completed ? "checked" : ""
      }" onclick="toggleTask('${task.id}')">
        ${task.completed ? "✓" : ""}
      </div>

      <div class="task-content">
        ${
          isEditing
            ? `<input class="edit-input"
                 id="edit-${task.id}"
                 value="${escapeHtml(task.text)}"
                 onblur="saveEdit('${task.id}')">`
            : `<div class="task-text">${escapeHtml(task.text)}</div>`
        }

        <div class="task-meta">
          <span class="task-cat-badge">${task.category}</span>
        </div>
      </div>

      <div class="task-actions">
        ${
          !task.completed
            ? `<button class="action-btn edit"
                 onclick="startEdit('${task.id}')">✏️</button>`
            : ""
        }

        <button class="action-btn delete"
          onclick="deleteTask('${task.id}')">🗑️</button>
      </div>
    `;

    list.appendChild(item);
  });
}

/* ---------------- STATS ---------------- */
function updateStats() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const left = total - done;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statDone").textContent = done;
  document.getElementById("statLeft").textContent = left;
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressPct").textContent = pct + "%";
}

/* ---------------- INPUT LISTENERS ---------------- */
function setupInputListeners() {
  const input = document.getElementById("taskInput");

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") addTask();
  });
}

/* ---------------- PDF REPORT ---------------- */
function generatePDFReport() {
  const completed = tasks.filter((t) => t.completed);

  let report = `
TASKY PRODUCTIVITY REPORT
========================

Date: ${new Date().toLocaleDateString()}

Completed Tasks:
`;

  if (completed.length === 0) {
    report += "\nNo completed tasks.";
  } else {
    completed.forEach((t, i) => {
      report += `\n${i + 1}. ${t.text}`;
    });
  }

  report += `

------------------------
Total Tasks: ${tasks.length}
Completed: ${completed.length}
Pending: ${tasks.length - completed.length}
`;

  const blob = new Blob([report], { type: "text/plain" });
  const a = document.createElement("a");

  a.href = URL.createObjectURL(blob);
  a.download = "tasky-report.txt";
  a.click();
}

/* ---------------- HELPERS ---------------- */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------- GLOBAL ---------------- */
window.addTask = addTask;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.startEdit = startEdit;
window.saveEdit = saveEdit;
window.cancelEdit = cancelEdit;
window.setFilter = setFilter;
window.setCatFilter = setCatFilter;
window.clearCompleted = clearCompleted;
window.generateAITasks = generateAITasks;
window.generatePDFReport = generatePDFReport;