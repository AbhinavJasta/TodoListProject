const form = document.getElementById("todo-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const API_BASE = "http://localhost:5000/api";

/* ---------- Load Todos ---------- */
async function loadTodos() {
  try {
    const res = await fetch(`${API_BASE}/todos`);
    if (!res.ok) throw new Error("Failed to fetch todos");
    const todos = await res.json();
    renderTodos(todos);
  } catch (err) {
    console.error(err);
  }
}

/* ---------- Render Todos ---------- */
function renderTodos(todos) {
  list.innerHTML = "";
  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.dataset.id = todo._id;
    li.className = todo.completed ? "completed" : "";

    li.innerHTML = `
      <span class="task-text">${escapeHtml(todo.text)}</span>
      <div class="actions">
        <button class="complete" title="${todo.completed ? "Unmark" : "Complete"}">✔</button>
        <button class="edit" title="Edit Task">✏</button>
        <button class="delete" title="Delete Task">🗑</button>
      </div>
    `;

    list.appendChild(li);
  });
}

function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* ---------- Add Todo ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  try {
    const res = await fetch(`${API_BASE}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("Add failed");
    input.value = "";
    loadTodos();
  } catch (err) {
    console.error(err);
  }
});

/* ---------- Action Handlers ---------- */
list.addEventListener("click", async (e) => {
  const btn = e.target;
  const li = btn.closest("li");
  if (!li) return;
  const id = li.dataset.id;

  if (li.classList.contains("editing") && !btn.classList.contains("save") && !btn.classList.contains("cancel")) {
    return;
  }

  /* ---- DELETE ---- */
  if (btn.classList.contains("delete")) {
    const actions = li.querySelector(".actions");
    const originalButtons = actions.innerHTML;

    actions.innerHTML = `
      <div class="delete-confirm">
        <span>Delete?</span>
        <button class="yes">Yes</button>
        <button class="no">No</button>
      </div>
    `;

    actions.querySelector(".yes").addEventListener("click", async () => {
      try {
        await fetch(`${API_BASE}/todos/${id}`, { method: "DELETE" });
        loadTodos();
      } catch (err) {
        console.error(err);
      }
    });

    actions.querySelector(".no").addEventListener("click", () => {
      actions.innerHTML = originalButtons;
    });

    return;
  }

  /* ---- COMPLETE ---- */
  if (btn.classList.contains("complete")) {
    try {
      const isCompleted = li.classList.contains("completed");
      await fetch(`${API_BASE}/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !isCompleted }),
      });
      li.classList.toggle("completed");
    } catch (err) {
      console.error(err);
    }
    return;
  }

  /* ---- EDIT ---- */
  if (btn.classList.contains("edit")) {
    if (li.classList.contains("completed")) {
      showInlineWarning(li, "Can't edit a completed task");
      return;
    }

    const textSpan = li.querySelector(".task-text");
    const currentText = textSpan.textContent;

    li.classList.add("editing");

    const inputField = document.createElement("input");
    inputField.type = "text";
    inputField.value = currentText;
    inputField.className = "edit-input";

    textSpan.replaceWith(inputField);

    const actions = li.querySelector(".actions");
    actions.innerHTML = `
      <button class="save" title="Save">💾</button>
      <button class="cancel" title="Cancel">✖</button>
    `;

    inputField.focus();

    actions.querySelector(".save").addEventListener("click", async () => {
      const newText = inputField.value.trim();
      if (!newText) return showInlineWarning(li, "Task cannot be empty!");
      try {
        await fetch(`${API_BASE}/todos/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: newText }),
        });
        li.classList.remove("editing");
        loadTodos();
      } catch (err) {
        console.error("Save failed:", err);
      }
    });

    actions.querySelector(".cancel").addEventListener("click", () => {
      li.classList.remove("editing");
      loadTodos();
    });
  }
});

/* ---------- Inline Warning ---------- */
function showInlineWarning(li, message) {
  if (li.querySelector(".inline-warning")) return;

  const warn = document.createElement("div");
  warn.className = "inline-warning";
  warn.textContent = message;
  li.appendChild(warn);

  setTimeout(() => warn.remove(), 2500);
}

/* ---------- Init ---------- */
loadTodos();
