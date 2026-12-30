
// TaskFlow Pro - JavaScript

// Get saved tasks from LocalStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentPage = "all";
let currentCategory = "All";
let editId = null;

// Get today's date
function todayDate() {
    let today = new Date();
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");
    let day = String(today.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// Save tasks in LocalStorage
function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Show task form
function showForm() {
    document.getElementById("taskForm").style.display = "block";
    document.getElementById("formTitle").textContent = "Add New Task";
}

// Hide task form
function hideForm() {
    document.getElementById("taskForm").style.display = "none";
    editId = null;
    document.getElementById("taskTitle").value = "";
    document.getElementById("taskNote").value = "";
    document.getElementById("taskDate").value = "";
    document.getElementById("taskPriority").value = "Low";
    document.getElementById("taskCategory").value = "Work";
}

// Add or update a task
function saveTask() {

    let title = document.getElementById("taskTitle").value.trim();
    let note = document.getElementById("taskNote").value.trim();
    let date = document.getElementById("taskDate").value;
    let priority = document.getElementById("taskPriority").value;
    let category = document.getElementById("taskCategory").value;

    if (title.length < 3 || title.length > 80) {
        alert("Task title must contain 3 to 80 characters.");
        return;
    }

    if (editId !== null) {

        let task = tasks.find(t => t.id === editId);

        task.title = title;
        task.note = note;
        task.date = date;
        task.priority = priority;
        task.category = category;

    } else {

        let newTask = {
            id: Date.now(),
            title: title,
            note: note,
            date: date,
            priority: priority,
            category: category,
            completed: false,
            completedAt: null
        };

        tasks.push(newTask);
    }

    saveData();
    hideForm();
    displayTasks();
}

// Display all tasks
function displayTasks() {

    let list = document.getElementById("taskList");
    let search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    // Filter tasks
    let filteredTasks = tasks.filter(task => {

        let matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.note.toLowerCase().includes(search);

        let matchesPage = true;

        if (currentPage === "pending") {
            matchesPage = !task.completed;
        }

        if (currentPage === "completed") {
            matchesPage = task.completed;
        }

        let matchesCategory =
            currentCategory === "All" ||
            task.category === currentCategory;

        return matchesSearch && matchesPage && matchesCategory;
    });

    // Show tasks
    if (filteredTasks.length === 0) {
        list.textContent = "No tasks yet! Add your first task.";
    }

    filteredTasks.forEach(task => {

        let card = document.createElement("div");
        card.className = "task";

        if (task.completed) {
            card.classList.add("completed-task");
        }

        // Task information
        let info = document.createElement("div");
        info.className = "task-info";

        let title = document.createElement("h3");
        title.textContent = task.title;

        let note = document.createElement("p");
        note.textContent = task.note || "No description";

        let details = document.createElement("small");
        details.textContent =
            "Due: " + (task.date || "No date") +
            " | " + task.category + " | ";

        let priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " Priority";

        info.appendChild(title);
        info.appendChild(note);
        info.appendChild(details);
        info.appendChild(priority);

        // Task buttons
        let actions = document.createElement("div");
        actions.className = "task-actions";

        let doneBtn = document.createElement("button");
        doneBtn.className = "done";
        doneBtn.textContent = task.completed ? "Undo" : "✓ Done";
        doneBtn.onclick = function() {
            toggleTask(task.id);
        };

        let editBtn = document.createElement("button");
        editBtn.className = "edit";
        editBtn.textContent = "Edit";
        editBtn.onclick = function() {
            editTask(task.id);
        };

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = function() {
            deleteTask(task.id);
        };

        actions.appendChild(doneBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(info);
        card.appendChild(actions);

        list.appendChild(card);
    });

    updateDashboard();
}

// Update task dashboard
function updateDashboard() {

    let total = tasks.length;

    let completed = tasks.filter(t => t.completed).length;

    let pending = total - completed;

    let progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total").textContent = total;

    document.getElementById("completed").textContent = completed;

    document.getElementById("pending").textContent = pending;

    document.getElementById("progress").textContent = progress + "%";

    document.getElementById("progressBar").style.width =
        progress + "%";

    // Quick Insights
    let work = tasks.filter(t => t.category === "Work").length;

    let personal = tasks.filter(t => t.category === "Personal").length;

    let today = tasks.filter(t =>
        t.completed && t.completedAt === todayDate()
    ).length;

    document.getElementById("workCount").textContent = work;

    document.getElementById("personalCount").textContent = personal;

    document.getElementById("doneToday").textContent = today;
}

// Mark task complete or incomplete
function toggleTask(id) {

    let task = tasks.find(t => t.id === id);

    task.completed = !task.completed;

    task.completedAt = task.completed ? todayDate() : null;

    saveData();
    displayTasks();
}

// Edit task
function editTask(id) {

    let task = tasks.find(t => t.id === id);

    editId = id;

    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskNote").value = task.note;
    document.getElementById("taskDate").value = task.date;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskCategory").value = task.category;

    document.getElementById("formTitle").textContent = "Edit Task";

    document.getElementById("taskForm").style.display = "block";
}

// Delete task
function deleteTask(id) {

    if (confirm("Are you sure you want to delete this task?")) {

        tasks = tasks.filter(t => t.id !== id);

        saveData();
        displayTasks();
    }
}

// Change page filter
function setPage(page) {

    currentPage = page;
    displayTasks();
}

// Change category filter
function setCategory(category) {

    currentCategory = category;
    displayTasks();
}

// Dark Mode
function toggleDark() {

    document.body.classList.toggle("dark");

    let isDark = document.body.classList.contains("dark");

    localStorage.setItem("darkMode", isDark);
}

// Restore Dark Mode
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

// Display saved tasks when page loads
displayTasks();
