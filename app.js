const STORAGE_KEY = "simple_todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const countEl = document.getElementById("todo-count");
const clearBtn = document.getElementById("clear-completed");

let todos = loadTodos();
let editingId = null;

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// Create
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.push({
    id: Date.now().toString(),
    text: trimmed,
    completed: false,
  });
  saveTodos();
  render();
}

// Update (toggle)
function toggleTodo(id) {
  todos = todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTodos();
  render();
}

// Update (text)
function updateTodo(id, newText) {
  const trimmed = newText.trim();
  if (trimmed) {
    todos = todos.map((t) => (t.id === id ? { ...t, text: trimmed } : t));
    saveTodos();
  }
  editingId = null;
  render();
}

// Delete
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  if (editingId === id) editingId = null;
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
}

// Read & Render
function render() {
  list.innerHTML = "";

  for (const todo of todos) {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));
    li.appendChild(checkbox);

    const actions = document.createElement("div");
    actions.className = "actions";

    if (editingId === todo.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = todo.text;

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") updateTodo(todo.id, editInput.value);
        if (e.key === "Escape") {
          editingId = null;
          render();
        }
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "save-btn";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", () => updateTodo(todo.id, editInput.value));

      li.appendChild(editInput);
      actions.appendChild(saveBtn);
      setTimeout(() => editInput.focus(), 0);
    } else {
      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = todo.text;
      span.addEventListener("dblclick", () => {
        editingId = todo.id;
        render();
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        editingId = todo.id;
        render();
      });

      li.appendChild(span);
      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));
    actions.appendChild(deleteBtn);

    li.appendChild(actions);
    list.appendChild(li);
  }

  const remaining = todos.filter((t) => !t.completed).length;
  countEl.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

clearBtn.addEventListener("click", clearCompleted);

render();
