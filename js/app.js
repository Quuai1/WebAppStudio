const STORAGE_KEY = "alpha_web_studio_tasks_v1";
const ACCENTS = ["#ff7043", "#64b5f6", "#81c784", "#e5a93b", "#ce93d8"];

let accentIdx = Number(localStorage.getItem("alpha_web_accent") || "0") % ACCENTS.length;
let tasks = loadTasks();

const taskListEl = document.getElementById("taskList");
const taskInputEl = document.getElementById("taskInput");
const totalEl = document.getElementById("metricTotal");
const doneEl = document.getElementById("metricDone");
const pctEl = document.getElementById("metricPct");

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (err) {
    console.warn("Failed to parse saved tasks:", err);
  }
  return [
    { id: 1, text: "Inspect live logs in DevTools Console", done: false },
    { id: 2, text: "Edit css/style.css and tap RELOAD", done: false },
    { id: 3, text: "Export standalone offline Web APK", done: true }
  ];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function applyAccent() {
  const color = ACCENTS[accentIdx];
  document.documentElement.style.setProperty("--accent", color);
  localStorage.setItem("alpha_web_accent", String(accentIdx));
  console.log("[WebStudio] Accent color ->", color);
}

function render() {
  taskListEl.innerHTML = "";
  let doneCount = 0;
  for (const t of tasks) {
    if (t.done) doneCount++;
    const li = document.createElement("li");
    li.className = "task-item" + (t.done ? " done" : "");

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = (t.done ? "[x] " : "[ ] ") + t.text;
    span.addEventListener("click", () => {
      t.done = !t.done;
      saveTasks();
      render();
      console.log("[WebStudio] Toggled task:", t.text, "done=" + t.done);
    });

    const delBtn = document.createElement("button");
    delBtn.className = "btn task-del";
    delBtn.textContent = "DEL";
    delBtn.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== t.id);
      saveTasks();
      render();
      console.log("[WebStudio] Removed task:", t.text);
    });

    li.appendChild(span);
    li.appendChild(delBtn);
    taskListEl.appendChild(li);
  }
  totalEl.textContent = String(tasks.length);
  doneEl.textContent = String(doneCount);
  const pct = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  pctEl.textContent = pct + "%";
}

function addTask() {
  const text = taskInputEl.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, done: false });
  taskInputEl.value = "";
  saveTasks();
  render();
  console.log("[WebStudio] Added task:", text);
}

document.getElementById("addBtn").addEventListener("click", addTask);
taskInputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});
document.getElementById("accentBtn").addEventListener("click", () => {
  accentIdx = (accentIdx + 1) % ACCENTS.length;
  applyAccent();
});
document.getElementById("clearDoneBtn").addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  render();
  console.log("[WebStudio] Cleared completed tasks");
});

applyAccent();
render();
console.log("[WebStudio] Ready • tasks=" + tasks.length + " • origin=" + location.origin);
