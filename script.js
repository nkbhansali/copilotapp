const STORAGE_KEY = "taskManager.tasks.v1";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const formError = document.getElementById("form-error");
const taskStats = document.getElementById("task-stats");
const filterButtons = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("theme-toggle");
const THEME_KEY = "taskManager.theme.v1";

// Restore saved theme preference
(function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        themeToggle.setAttribute("aria-pressed", "true");
        themeToggle.querySelector(".theme-icon").textContent = "☀️";
    }
})();


let tasks = loadTasks();
let currentFilter = "all";

renderTasks();

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = taskInput.value.trim();
    if (!text) {
        formError.textContent = "Please enter a task before adding.";
        taskInput.focus();
        return;
    }

    formError.textContent = "";
    tasks.push({
        id: crypto.randomUUID(),
        text,
        completed: false
    });

    saveTasks();
    renderTasks();
    form.reset();
    taskInput.focus();
});

taskList.addEventListener("click", (event) => {
    const target = event.target;

    if (target instanceof HTMLButtonElement && target.dataset.action === "delete") {
        const taskId = target.dataset.id;
        tasks = tasks.filter((task) => task.id !== taskId);
        saveTasks();
        renderTasks();
    }
});

taskList.addEventListener("change", (event) => {
    const target = event.target;

    if (target instanceof HTMLInputElement && target.dataset.action === "toggle") {
        const taskId = target.dataset.id;
        tasks = tasks.map((task) => (
            task.id === taskId
                ? { ...task, completed: target.checked }
                : task
        ));

        saveTasks();
        renderTasks();
    }
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter || "all";
        renderTasks();
    });
});

themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        themeToggle.setAttribute("aria-pressed", "false");
        themeToggle.querySelector(".theme-icon").textContent = "🌙";
        localStorage.setItem(THEME_KEY, "light");
    } else {
        document.documentElement.setAttribute("data-theme", "dark");
        themeToggle.setAttribute("aria-pressed", "true");
        themeToggle.querySelector(".theme-icon").textContent = "☀️";
        localStorage.setItem(THEME_KEY, "dark");
    }
});

function renderTasks() {
    taskList.innerHTML = "";

    updateFilterButtons();

    const filteredTasks = tasks.filter((task) => {
        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (tasks.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "No tasks yet. Add one to get started.";
        empty.className = "task-item";
        taskList.appendChild(empty);
        updateStats();
        return;
    }

    if (filteredTasks.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = currentFilter === "completed"
            ? "No completed tasks yet."
            : "No pending tasks right now.";
        empty.className = "task-item";
        taskList.appendChild(empty);
        updateStats();
        return;
    }

    const fragment = document.createDocumentFragment();

    filteredTasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = `task-item${task.completed ? " completed" : ""}`;

        const main = document.createElement("div");
        main.className = "task-main";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "toggle";
        checkbox.dataset.id = task.id;
        checkbox.id = `task-${task.id}`;

        const label = document.createElement("label");
        label.htmlFor = checkbox.id;
        label.textContent = task.text;

        main.append(checkbox, label);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;
        deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

        item.append(main, deleteButton);
        fragment.appendChild(item);
    });

    taskList.appendChild(fragment);
    updateStats();
}

function updateFilterButtons() {
    filterButtons.forEach((button) => {
        const isActive = button.dataset.filter === currentFilter;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

function updateStats() {
    const completedCount = tasks.filter((task) => task.completed).length;
    taskStats.textContent = `${tasks.length} tasks total, ${completedCount} completed`;
}

function loadTasks() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.filter((task) => (
            task
            && typeof task.id === "string"
            && typeof task.text === "string"
            && typeof task.completed === "boolean"
        ));
    } catch {
        return [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
