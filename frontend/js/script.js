
const API_URL = "https://task-management-app-237e.onrender.com/api/tasks";
// USER AUTHENTICATION
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const logoutBtn = document.getElementById("logoutBtn");
const welcomeUser = document.getElementById("welcomeUser");

if (!token || !user) {
    window.location.href = "login.html";
}

if (user && welcomeUser) {
    welcomeUser.textContent = `Welcome, ${user.name}!`;
}

// LOGOUT
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// HTML ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const searchTask = document.getElementById("searchTask");
const filterTasks = document.getElementById("filterTasks");

let tasks = [];

// API REQUEST FUNCTION
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json();

    if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

// LOAD TASKS
async function loadTasks() {
    try {
        const data = await apiRequest(API_URL);

        tasks = data.tasks || [];

        displayTasks();

    } catch (error) {
        console.error(error);
        taskList.innerHTML = "<p>Unable to load tasks.</p>";
    }
}

// DISPLAY TASKS AND STATISTICS
function displayTasks() {

    const filter = filterTasks.value;

    // TASK STATISTICS
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    // FILTER TASKS
    const searchText = searchTask.value.toLowerCase().trim();

const filteredTasks = tasks.filter(task => {

    const matchesSearch = task.title
        .toLowerCase()
        .includes(searchText);

    const matchesFilter =
        filter === "all" ||
        (filter === "pending" && !task.completed) ||
        (filter === "completed" && task.completed);

    return matchesSearch && matchesFilter;
});

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            "<p>No tasks available. Add your first task!</p>";
        return;
    }

    // CREATE TASK CARDS
    filteredTasks.forEach(task => {

        const div = document.createElement("div");
        div.className = "task-item";

        // TASK TITLE
        const title = document.createElement("span");
        title.textContent = task.title;

        if (task.completed) {
            title.style.textDecoration = "line-through";
        }

        // TASK DETAILS
        const details = document.createElement("div");

        details.style.display = "flex";
        details.style.flexDirection = "column";
        details.style.gap = "5px";
        details.style.minWidth = "100px";

        // TASK STATUS
        const status = document.createElement("small");

        status.textContent = task.completed
            ? "Completed"
            : "Pending";

        status.style.color = task.completed
            ? "#16a34a"
            : "#d97706";

        status.style.fontWeight = "bold";

        // CREATED DATE
        const date = document.createElement("small");

        date.textContent = task.createdAt
            ? "Created: " + new Date(task.createdAt).toLocaleDateString()
            : "Date unavailable";

        date.style.color = "#64748b";

        details.append(status, date);

        // EDIT BUTTON
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.style.background = "#7c3aed";
        editBtn.onclick = () => editTask(task);

        // COMPLETE / UNDO BUTTON
        const completeBtn = document.createElement("button");

        completeBtn.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeBtn.onclick = () => updateTask(task);

        // DELETE BUTTON
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deleteTask(task._id);

        // ADD ELEMENTS TO TASK CARD
        div.append(
            details,
            title,
            editBtn,
            completeBtn,
            deleteBtn
        );

        taskList.appendChild(div);
    });
}

// ADD TASK
taskForm.addEventListener("submit", async event => {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    try {

        await apiRequest(API_URL, {
            method: "POST",
            body: JSON.stringify({ title })
        });

        taskInput.value = "";

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
});

// EDIT TASK
async function editTask(task) {

    const newTitle = prompt(
        "Edit your task:",
        task.title
    );

    if (newTitle === null) return;

    if (!newTitle.trim()) {
        alert("Task title cannot be empty.");
        return;
    }

    try {

        await apiRequest(`${API_URL}/${task._id}`, {
            method: "PUT",
            body: JSON.stringify({
                title: newTitle.trim()
            })
        });

        await loadTasks();

        alert("Task updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// COMPLETE / UNDO TASK
async function updateTask(task) {

    try {

        await apiRequest(`${API_URL}/${task._id}`, {
            method: "PUT",
            body: JSON.stringify({
                completed: !task.completed
            })
        });

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// DELETE TASK
async function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {

        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// FILTER TASKS
filterTasks.addEventListener("change", displayTasks);
searchTask.addEventListener("input", displayTasks);

// INITIAL LOAD
loadTasks();
