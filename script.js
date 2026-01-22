// State Management
let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let editIndex = null;

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchTask");
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const focusSubjectEl = document.getElementById("focusSubject");
const submitBtn = document.getElementById("submitBtn");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    renderTasks();
    setupReminders();
});

// Create/Update Task
taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const subject = document.getElementById("subject").value;
    const taskContent = document.getElementById("task").value;
    const dueDate = document.getElementById("dueDate").value;

    const taskData = {
        id: editIndex !== null ? tasks[editIndex].id : Date.now(),
        subject,
        task: taskContent,
        dueDate,
        completed: editIndex !== null ? tasks[editIndex].completed : false,
        priority: 'Medium' // Default for now
    };

    if (editIndex === null) {
        tasks.push(taskData);
        showToast("Task added successfully!", "success");
    } else {
        tasks[editIndex] = taskData;
        editIndex = null;
        submitBtn.innerText = "Add Task";
        showToast("Task updated successfully!", "info");
    }

    saveAndRender();
    taskForm.reset();
});

// Search functionality
searchInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    renderTasks(term);
});

// CRUD Operations
function toggleStatus(id) {
    const index = tasks.findIndex(t => t.id === id);
    tasks[index].completed = !tasks[index].completed;
    saveAndRender();
    showToast(tasks[index].completed ? "Task completed! 🎉" : "Task pending", "info");
}

function editTask(id) {
    const index = tasks.findIndex(t => t.id === id);
    const t = tasks[index];

    document.getElementById("subject").value = t.subject;
    document.getElementById("task").value = t.task;
    document.getElementById("dueDate").value = t.dueDate;

    editIndex = index;
    submitBtn.innerText = "Update Task";
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(t => t.id !== id);
        saveAndRender();
        showToast("Task deleted", "danger");
    }
}

// UI Rendering
function renderTasks(filter = "") {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(t =>
        t.subject.toLowerCase().includes(filter) ||
        t.task.toLowerCase().includes(filter)
    );

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem;">No tasks found. Add your first study task above!</p>`;
    }

    filteredTasks.forEach(t => {
        const card = document.createElement("div");
        card.className = `task-card ${t.completed ? 'completed' : ''}`;
        card.innerHTML = `
            <div class="task-info">
                <h4>${t.task}</h4>
                <div class="task-meta">
                    <span><i class="fas fa-book"></i> ${t.subject}</span>
                    <span><i class="fas fa-calendar-alt"></i> ${t.dueDate}</span>
                </div>
            </div>
            <div class="actions">
                <button class="btn-icon success" onclick="toggleStatus(${t.id})">
                    <i class="fas ${t.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="btn-icon edit" onclick="editTask(${t.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteTask(${t.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        taskList.appendChild(card);
    });

    updateDashboard();
}

function updateDashboard() {
    totalTasksEl.innerText = tasks.length;
    completedTasksEl.innerText = tasks.filter(t => t.completed).length;

    // Find Focus Subject (most frequent subject)
    if (tasks.length > 0) {
        const subjects = tasks.map(t => t.subject);
        const focus = subjects.sort((a, b) =>
            subjects.filter(v => v === a).length - subjects.filter(v => v === b).length
        ).pop();
        focusSubjectEl.innerText = focus;
    } else {
        focusSubjectEl.innerText = "-";
    }
}

function saveAndRender() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
    renderTasks(searchInput.value.toLowerCase());
}

// Notifications / Toast
function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.style.borderLeftColor = getComputedStyle(document.documentElement).getPropertyValue(`--${type}`).trim();
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Reminders
function setupReminders() {
    setInterval(() => {
        const today = new Date().toISOString().split("T")[0];
        tasks.forEach(t => {
            if (!t.completed && t.dueDate === today) {
                // Check if already notified today (simple version)
                if (!window.notifiedTasks) window.notifiedTasks = new Set();
                const notificationId = `${t.id}-${today}`;

                if (!window.notifiedTasks.has(notificationId)) {
                    showToast(`Reminder: ${t.task} (${t.subject}) is due today!`, "info");
                    window.notifiedTasks.add(notificationId);
                }
            }
        });
    }, 30000); // Check every 30 seconds
}
