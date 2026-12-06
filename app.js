let config;
let allCategories = [];   // kept so every task card can show a category dropdown

async function loadConfig() {
    const response = await fetch("config.json");
    config = await response.json();
    await loadCategories();   // wait: task cards need the categories first
    loadTasks();
}

// GET /categories?select=*  -> fill the category dropdown
async function loadCategories() {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/categories?select=*`,
        {
            headers: {
                apikey: config.supabasePublishableKey
            }
        }
    );

    const categories = await response.json();
    allCategories = categories;

    const select = document.getElementById("task-category");
    select.innerHTML = `<option value="">No category</option>`;

    const list = document.getElementById("category-list");
    list.innerHTML = "";

    // remember the chosen filter so it survives a reload of the list
    const filter = document.getElementById("filter-category");

    const chosenFilter = filter.value;
    filter.innerHTML = `<option value="">All categories</option>`;

    categories.forEach(category => {
        select.innerHTML += `<option value="${category.id}">${category.name}</option>`;
        list.innerHTML += `<li>${category.name}</li>`;
        filter.innerHTML += `<option value="${category.id}">${category.name}</option>`;
    });

    filter.value = chosenFilter;
}

// POST /categories  -> create a new category
async function addCategory(name) {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/categories`,
        {
            method: "POST",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name
            })
        }
    );

    console.log("Category status:", response.status);

    await loadCategories();

    loadTasks();   // refresh task cards so their dropdowns include the new category
}

document
.getElementById("category-form")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name =
        document.getElementById("category-name").value;

    await addCategory(name);

    e.target.reset();
});

// GET /tasks?select=*,categories(name)  -> tasks together with category names
async function loadTasks() {

    // start with all tasks + category names, sorted by id
    let url = `${config.supabaseUrl}/rest/v1/tasks?select=*,categories(name)&order=id.asc`;

    const categoryFilter = document.getElementById("filter-category").value;
    const statusFilter = document.getElementById("filter-status").value;

    // add a filter only if the user picked something
    if (categoryFilter) {
        url += `&category_id=eq.${categoryFilter}`;   // e.g. &category_id=eq.1
    }
    if (statusFilter) {
        url += `&completed=eq.${statusFilter}`;       // e.g. &completed=eq.false

    }

    const response = await fetch(
        url,
        {
            headers: {
                apikey: config.supabasePublishableKey
            }
        }
    );

    const tasks = await response.json();

    displayTasks(tasks);
}

function displayTasks(tasks) {

    const taskList =
        document.getElementById("task-list");

    taskList.innerHTML = "";

    tasks.forEach(task => {

        // build the options for this task's category dropdown
        let categoryOptions = `<option value="">None</option>`;
        allCategories.forEach(category => {
            const selected = category.id === task.category_id ? "selected" : "";
            categoryOptions += `<option value="${category.id}" ${selected}>${category.name}</option>`;
        });


        taskList.innerHTML += `
        <div class="task-item" data-id="${task.id}">
            <h3 class="task-title">${task.title}</h3>

            <p class="task-category">
                Category: ${task.categories ? task.categories.name : "None"}
            </p>

            <label>
                Change category:
                <select onchange="changeCategory(${task.id}, this.value)">
                    ${categoryOptions}
                </select>
            </label>

            <p class="task-description">
                ${task.description || ""}
            </p>

            <p class="task-status">
                ${task.completed ? "Completed" : "Incomplete"}
            </p>

            <button
            class="toggle-task"
            onclick="toggleTask(${task.id}, ${task.completed})">
            Toggle
            </button>

            <button
            class="edit-task"
            onclick="editTask(${task.id}, '${task.title}', '${task.description || ""}')">

            Edit
            </button>

            <button
            class="delete-task"
            onclick="deleteTask(${task.id})">
            Delete
            </button>
        </div>
        `;
    });
}

// POST /tasks  -> create a task (now with a category)
async function addTask(title, description, categoryId) {

    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/tasks`,
        {
            method: "POST",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                description: description,
                completed: false,
                category_id: categoryId ? Number(categoryId) : null
            })
        }

    );

    console.log("Status:", response.status);

    loadTasks();
}

document
.getElementById("task-form")
.addEventListener("submit", async (e) => {

    e.preventDefault();

    const title =
        document.getElementById("task-title").value;

    const description =
        document.getElementById("task-description").value;

    const categoryId =
        document.getElementById("task-category").value;

    await addTask(title, description, categoryId);

    e.target.reset();
});

async function deleteTask(id) {

    console.log("DELETE CLICKED", id);

    const response = await fetch(

        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "DELETE",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`
            }
        }
    );

    console.log("DELETE STATUS:", response.status);

    const result = await response.text();

    console.log("DELETE RESPONSE:", result);

    loadTasks();
}

async function toggleTask(id, completed) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "PATCH",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                completed: !completed

            })
        }
    );

    loadTasks();
}

function editTask(id, title, description) {

    const newTitle = prompt("Edit title:", title);

    if (!newTitle) return;

    updateTask(id, newTitle, description);
}

async function updateTask(id, title, description) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "PATCH",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                description: description
            })
        }

    );

    loadTasks();
}

// PATCH /tasks?id=eq.X  -> change the category of an existing task
async function changeCategory(id, categoryId) {

    await fetch(
        `${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`,
        {
            method: "PATCH",
            headers: {
                apikey: config.supabasePublishableKey,
                Authorization: `Bearer ${config.supabasePublishableKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                category_id: categoryId ? Number(categoryId) : null
            })
        }
    );

    loadTasks();
}

// reload the task list whenever a filter changes
document.getElementById("filter-category").addEventListener("change", loadTasks);
document.getElementById("filter-status").addEventListener("change", loadTasks);

window.toggleTask = toggleTask;
window.deleteTask = deleteTask;

window.editTask = editTask;
window.changeCategory = changeCategory;

loadConfig();
