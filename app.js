/**
 * ═══════════════════════════════════════════════
 *  Todo App — Frontend JavaScript
 * ═══════════════════════════════════════════════
 *  Connects to Flask backend via fetch() API.
 *  Falls back to localStorage when backend is
 *  unavailable (offline mode).
 * ═══════════════════════════════════════════════
 */

// ── Configuration ─────────────────────────────
const API_URL = "http://localhost:5000"; // Flask backend URL
const LS_KEY = "todo_app_tasks";         // localStorage key

// ── State ─────────────────────────────────────
let tasks = [];               // Array of task objects
let currentFilter = "all";    // "all" | "active" | "completed"
let backendOnline = false;    // Is the Flask server running?

// ── DOM Elements ──────────────────────────────
const addTaskForm   = document.getElementById("addTaskForm");
const taskInput     = document.getElementById("taskInput");
const charCount     = document.getElementById("charCount");
const taskList      = document.getElementById("taskList");
const emptyState    = document.getElementById("emptyState");
const statusBadge   = document.getElementById("statusBadge");
const footerStats   = document.getElementById("footerStats");
const clearBtn      = document.getElementById("clearCompletedBtn");
const countAll      = document.getElementById("countAll");
const countActive   = document.getElementById("countActive");
const countDone     = document.getElementById("countDone");
const filterBtns    = document.querySelectorAll(".filter-btn");

// ═══════════════════════════════════════════════
//  Toast Notification System
// ═══════════════════════════════════════════════

/**
 * Create a toast container if it doesn't exist yet.
 */
function getToastContainer() {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Show a brief toast notification.
 * @param {string} message - The text to display
 * @param {"success"|"error"|"info"} type - The toast style
 */
function showToast(message, type = "info") {
  const container = getToastContainer();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Auto-remove after 2.5 seconds
  setTimeout(() => {
    toast.classList.add("removing");
    toast.addEventListener("animationend", () => toast.remove());
  }, 2500);
}

// ═══════════════════════════════════════════════
//  Backend Communication (fetch API)
// ═══════════════════════════════════════════════

/**
 * Check if the Flask backend is running.
 * Updates the status badge accordingly.
 */
async function checkBackend() {
  try {
    const res = await fetch(API_URL + "/", { method: "GET" });
    if (res.ok) {
      backendOnline = true;
      statusBadge.className = "status-badge online";
      statusBadge.querySelector(".status-text").textContent = "Backend connected";
    }
  } catch {
    backendOnline = false;
    statusBadge.className = "status-badge offline";
    statusBadge.querySelector(".status-text").textContent = "Offline — using local storage";
  }
}

/**
 * Fetch all tasks from the backend (or localStorage).
 */
async function fetchTasks() {
  if (backendOnline) {
    try {
      const res = await fetch(API_URL + "/tasks");
      tasks = await res.json();
      saveToLocalStorage(); // Keep localStorage in sync
    } catch {
      // If fetch fails, fallback to localStorage
      loadFromLocalStorage();
    }
  } else {
    loadFromLocalStorage();
  }
  renderTasks();
}

/**
 * Add a new task.
 * @param {string} title - The task title
 */
async function addTask(title) {
  if (backendOnline) {
    try {
      const res = await fetch(API_URL + "/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) {
        const err = await res.json();
        showToast(err.error || "Failed to add task", "error");
        return;
      }
      const newTask = await res.json();
      tasks.push(newTask);
      saveToLocalStorage();
    } catch {
      addTaskLocally(title); // Fallback
    }
  } else {
    addTaskLocally(title);
  }
  renderTasks();
  showToast("Task added!", "success");
}

/**
 * Toggle a task's completed status.
 * @param {number} id - The task ID
 */
async function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const newStatus = !task.completed;

  if (backendOnline) {
    try {
      const res = await fetch(API_URL + `/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: newStatus }),
      });
      if (res.ok) {
        task.completed = newStatus;
        saveToLocalStorage();
      }
    } catch {
      task.completed = newStatus;
      saveToLocalStorage();
    }
  } else {
    task.completed = newStatus;
    saveToLocalStorage();
  }
  renderTasks();
}

/**
 * Edit a task's title.
 * @param {number} id - The task ID
 * @param {string} newTitle - The updated title
 */
async function editTask(id, newTitle) {
  if (!newTitle.trim()) {
    showToast("Task title cannot be empty!", "error");
    return;
  }

  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  if (backendOnline) {
    try {
      const res = await fetch(API_URL + `/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      if (res.ok) {
        task.title = newTitle.trim();
        saveToLocalStorage();
      }
    } catch {
      task.title = newTitle.trim();
      saveToLocalStorage();
    }
  } else {
    task.title = newTitle.trim();
    saveToLocalStorage();
  }
  renderTasks();
  showToast("Task updated!", "info");
}

/**
 * Delete a task.
 * @param {number} id - The task ID
 */
async function deleteTask(id) {
  if (backendOnline) {
    try {
      await fetch(API_URL + `/tasks/${id}`, { method: "DELETE" });
    } catch {
      // Continue with local delete even if backend fails
    }
  }

  // Animate the removal first
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.add("removing");
    await new Promise((r) => setTimeout(r, 300));
  }

  tasks = tasks.filter((t) => t.id !== id);
  saveToLocalStorage();
  renderTasks();
  showToast("Task deleted", "error");
}

/**
 * Clear all completed tasks.
 */
async function clearCompleted() {
  const completedTasks = tasks.filter((t) => t.completed);
  if (completedTasks.length === 0) return;

  if (backendOnline) {
    // Delete each completed task from backend
    for (const task of completedTasks) {
      try {
        await fetch(API_URL + `/tasks/${task.id}`, { method: "DELETE" });
      } catch {
        // Continue even if one fails
      }
    }
  }

  tasks = tasks.filter((t) => !t.completed);
  saveToLocalStorage();
  renderTasks();
  showToast(`Cleared ${completedTasks.length} task(s)`, "info");
}

// ═══════════════════════════════════════════════
//  Local Storage (Offline Fallback)
// ═══════════════════════════════════════════════

/**
 * Save current tasks array to localStorage.
 */
function saveToLocalStorage() {
  localStorage.setItem(LS_KEY, JSON.stringify(tasks));
}

/**
 * Load tasks from localStorage.
 */
function loadFromLocalStorage() {
  const data = localStorage.getItem(LS_KEY);
  tasks = data ? JSON.parse(data) : [];
}

/**
 * Add a task locally (no backend).
 * Generates a simple ID from timestamp.
 */
function addTaskLocally(title) {
  const newTask = {
    id: Date.now(),
    title: title.trim(),
    completed: false,
    created_at: new Date().toISOString(),
  };
  tasks.push(newTask);
  saveToLocalStorage();
}

// ═══════════════════════════════════════════════
//  Rendering (Updating the UI)
// ═══════════════════════════════════════════════

/**
 * Format a date string into a readable format.
 * @param {string} dateStr - ISO date string
 * @returns {string} Formatted date like "May 11, 2026 • 2:30 PM"
 */
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + " • " + d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Get filtered tasks based on the current filter.
 */
function getFilteredTasks() {
  switch (currentFilter) {
    case "active":
      return tasks.filter((t) => !t.completed);
    case "completed":
      return tasks.filter((t) => t.completed);
    default:
      return tasks;
  }
}

/**
 * Render all tasks to the DOM.
 * This is the main function that updates the UI.
 */
function renderTasks() {
  const filtered = getFilteredTasks();

  // Update counts
  const activeCount = tasks.filter((t) => !t.completed).length;
  const doneCount = tasks.filter((t) => t.completed).length;
  countAll.textContent = tasks.length;
  countActive.textContent = activeCount;
  countDone.textContent = doneCount;

  // Footer stats
  footerStats.textContent = `${tasks.length} task${tasks.length !== 1 ? "s" : ""} total`;

  // Show/hide empty state
  if (filtered.length === 0) {
    taskList.innerHTML = "";
    emptyState.classList.add("visible");
    if (tasks.length === 0) {
      emptyState.querySelector(".empty-icon").textContent = "📝";
      emptyState.querySelector(".empty-text").textContent = "No tasks yet — add one above!";
    } else {
      emptyState.querySelector(".empty-icon").textContent = currentFilter === "completed" ? "🎉" : "✨";
      emptyState.querySelector(".empty-text").textContent =
        currentFilter === "completed" ? "No completed tasks!" : "All tasks are done!";
    }
    return;
  }

  emptyState.classList.remove("visible");

  // Build the task list HTML
  taskList.innerHTML = filtered
    .map(
      (task) => `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
      <input
        type="checkbox"
        class="task-checkbox"
        ${task.completed ? "checked" : ""}
        onclick="toggleTask(${task.id})"
        aria-label="Mark task as ${task.completed ? "incomplete" : "complete"}"
      />
      <div class="task-content">
        <div class="task-title">${escapeHTML(task.title)}</div>
        <div class="task-date">${formatDate(task.created_at)}</div>
      </div>
      <div class="task-actions">
        <button class="btn-icon edit" onclick="startEdit(${task.id})" aria-label="Edit task" title="Edit">✏️</button>
        <button class="btn-icon delete" onclick="deleteTask(${task.id})" aria-label="Delete task" title="Delete">🗑️</button>
      </div>
    </li>
  `
    )
    .join("");
}

/**
 * Escape HTML special characters to prevent XSS.
 * @param {string} str - Raw string
 * @returns {string} Escaped string
 */
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Enter edit mode for a specific task.
 * Replaces the task title with an input field.
 * @param {number} id - The task ID
 */
function startEdit(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const el = document.querySelector(`[data-id="${id}"]`);
  if (!el) return;

  const contentDiv = el.querySelector(".task-content");
  const actionsDiv = el.querySelector(".task-actions");

  // Replace title with input
  contentDiv.innerHTML = `
    <input
      type="text"
      class="edit-input"
      value="${escapeHTML(task.title)}"
      maxlength="200"
      id="editInput_${id}"
    />
  `;

  // Replace actions with save/cancel buttons
  actionsDiv.innerHTML = `
    <button class="btn-icon edit" onclick="saveEdit(${id})" title="Save">💾</button>
    <button class="btn-icon delete" onclick="renderTasks()" title="Cancel">❌</button>
  `;
  actionsDiv.style.opacity = "1";

  // Focus the input and select all text
  const input = document.getElementById(`editInput_${id}`);
  input.focus();
  input.select();

  // Save on Enter, cancel on Escape
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveEdit(id);
    if (e.key === "Escape") renderTasks();
  });
}

/**
 * Save the edited task title.
 * @param {number} id - The task ID
 */
function saveEdit(id) {
  const input = document.getElementById(`editInput_${id}`);
  if (input) {
    editTask(id, input.value);
  }
}

// ═══════════════════════════════════════════════
//  Event Listeners
// ═══════════════════════════════════════════════

// ── Form submission (add new task) ────────────
addTaskForm.addEventListener("submit", (e) => {
  e.preventDefault(); // Prevent page reload

  const title = taskInput.value.trim();

  // Basic validation: don't allow empty tasks
  if (!title) {
    showToast("Please enter a task!", "error");
    taskInput.focus();
    return;
  }

  addTask(title);
  taskInput.value = "";
  charCount.textContent = "0/200";
  taskInput.focus();
});

// ── Character counter ─────────────────────────
taskInput.addEventListener("input", () => {
  charCount.textContent = `${taskInput.value.length}/200`;
});

// ── Filter buttons ────────────────────────────
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Update active state
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // Update filter and re-render
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ── Clear completed button ────────────────────
clearBtn.addEventListener("click", clearCompleted);

// ═══════════════════════════════════════════════
//  Initialize the App
// ═══════════════════════════════════════════════

/**
 * Start the app:
 * 1. Check if backend is available
 * 2. Load tasks (from backend or localStorage)
 * 3. Render the UI
 */
async function init() {
  await checkBackend();
  await fetchTasks();

  // Re-check backend status every 30 seconds
  setInterval(async () => {
    const wasBefore = backendOnline;
    await checkBackend();
    // If backend just came online, sync tasks
    if (!wasBefore && backendOnline) {
      await fetchTasks();
      showToast("Backend reconnected!", "success");
    }
  }, 30000);
}

// Launch!
init();
