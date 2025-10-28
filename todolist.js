const form = document.getElementById("todo-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const taskText = input.value.trim();
  if (taskText === "") return;

  const li = document.createElement("li");
  li.innerHTML = `
    <span class="task-text">${taskText}</span>
    <div class="actions">
      <button onclick="completeTask(this)"> Checked</button>
      <button onclick="editTask(this)">Edit</button>
      <button class="delete" onclick="deleteTask(this)">🗑</button>
    </div>
  `;
  list.appendChild(li);
  input.value = "";
});

function completeTask(button) {
  const li = button.closest("li");
  li.classList.toggle("completed");
  button.textContent = li.classList.contains("completed") ? "✅ Checked" : "Completed";
/*
  if (li.classList.contains("completed")) {
    button.textContent = "Checked";
  } else {
    button.textContent = "Completed";
  } */
}

function deleteTask(button) {
  const li = button.closest("li");
  li.remove();
}

function editTask(button) {
  const li = button.closest("li");
  const span = li.querySelector(".task-text");
  const currentText = span.textContent;

  const input = document.createElement("input");
  input.type = "text";
  input.value = currentText;
  input.className = "edit-input";

  const saveButton = document.createElement("button");
  saveButton.textContent = "Save";
  saveButton.onclick = function () {
    span.textContent = input.value.trim();
    li.replaceChild(span, input);
    saveButton.remove();
    button.style.display = "inline-block";
  };

  button.style.display = "none";
  li.replaceChild(input, span);
  button.parentElement.appendChild(saveButton);
}