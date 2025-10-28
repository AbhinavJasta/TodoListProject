const form = document.getElementById("todo-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const API_BASE = 'http://localhost:5000/api';

async function loadTodos() {
  try {
    const response = await fetch(`${API_BASE}/todos`);
    if (!response.ok) throw new Error('Failed to load todos');
    const todos = await response.json();
    renderTodos(todos);
  } catch (err) {
    console.error('Error loading todos:', err);
  }
}

function renderTodos(todos) {
  list.innerHTML = '';
  todos.forEach(todo => {
    const li = document.createElement("li");
    li.setAttribute('data-id', todo._id);
    li.className = todo.completed ? 'completed' : '';
    li.innerHTML = `
      <span class="task-text">${todo.text}</span>
      <div class="actions">
        <button onclick="completeTask('${todo._id}')">✅ ${todo.completed ? 'Checked' : 'Complete'}</button>
        <button onclick="editTask('${todo._id}')">Edit</button>
        <button class="delete" onclick="deleteTask('${todo._id}')">🗑</button>
      </div>
    `;
    list.appendChild(li);
  });
}

form.addEventListener("submit", async function (e) {
  e.preventDefault();
  const taskText = input.value.trim();
  if (taskText === "") return;

  try {
    const response = await fetch(`${API_BASE}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: taskText })
    });
    if (!response.ok) throw new Error('Failed to add todo');
    const newTodo = await response.json();
    input.value = "";
    loadTodos();
  } catch (err) {
    console.error('Error adding todo:', err);
  }
});

async function completeTask(id) {
  try {
    const getResponse = await fetch(`${API_BASE}/todos/${id}`);
    if (!getResponse.ok) throw new Error('Failed to fetch todo');
    const todo = await getResponse.json();
    const updates = { completed: !todo.completed };

    const response = await fetch(`${API_BASE}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error('Failed to update todo');
    loadTodos();
  } catch (err) {
    console.error('Error completing todo:', err);
  }
}

async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  try {
    const response = await fetch(`${API_BASE}/todos/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete todo');
    loadTodos();
  } catch (err) {
    console.error('Error deleting todo:', err);
  }
}

async function editTask(id) {
  try {
    const getResponse = await fetch(`${API_BASE}/todos/${id}`);
    if (!getResponse.ok) throw new Error('Failed to fetch todo');
    const todo = await getResponse.json();
    const currentText = todo.text;

    const li = document.querySelector(`li[data-id="${id}"]`);
    const span = li.querySelector(".task-text");

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.value = currentText;
    editInput.className = "edit-input";

    const saveButton = document.createElement("button");
    saveButton.textContent = "Save";
    saveButton.onclick = async function () {
      const newText = editInput.value.trim();
      if (newText === "") {
        alert('Task cannot be empty!');
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/todos/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newText })
        });
        if (!response.ok) throw new Error('Failed to save todo');
        loadTodos();
      } catch (err) {
        console.error('Error saving todo:', err);
      }
    };

    const editButton = li.querySelector('button[onclick="editTask(\'${id}\')"]');
    editButton.style.display = "none";
    li.replaceChild(editInput, span);
    li.querySelector('.actions').appendChild(saveButton);

    editInput.focus();
    editInput.select();
  } catch (err) {
    console.error('Error starting edit:', err);
  }
}

loadTodos();