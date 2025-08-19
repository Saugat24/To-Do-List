// Global array to store task data fetched from the backend
let tasks = [];

// Base API URL for all task-related operations
const API_URL = "/api/tasks";

// Fetches tasks from the backend and renders them based on the selected filter
async function fetchTasks(filter = "all") {
  const res = await fetch(API_URL); // GET request to retrieve all tasks
  tasks = await res.json(); // Convert JSON response to JavaScript array
  renderTasks(filter); // Display tasks using the specified filter
}

// Handles form submission to add a new task
async function addTask(e) {
  e.preventDefault(); // Prevent default form submission behavior (page reload)

  // Get form input values
  const title = document.getElementById("title").value;
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;
  const description = document.getElementById("description").value;

  // Create new task object
  const task = { title, dueDate, priority, description, completed: false };

  // Send POST request to add the task
  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });

  // Reset form after submission
  document.querySelector(".task-form").reset();

  // Refresh task list
  fetchTasks();
}

// Renders tasks based on the selected filter (all, completed, high priority, etc.)
function renderTasks(filter = "all") {
  const list = document.getElementById("taskList"); // Target container for tasks
  list.innerHTML = ""; // Clear previous tasks

  let filtered = tasks; // Start with all tasks

  // Apply filtering conditions
  if (filter === "completed") filtered = tasks.filter((t) => t.completed);
  else if (filter === "incomplete")
    filtered = tasks.filter((t) => !t.completed);
  else if (filter === "high")
    filtered = tasks.filter((t) => t.priority === "High");
  else if (filter === "medium")
    filtered = tasks.filter((t) => t.priority === "Medium");
  else if (filter === "low")
    filtered = tasks.filter((t) => t.priority === "Low");

  // Loop through and render each filtered task
  filtered.forEach((task) => {
    const div = document.createElement("div"); // Create task container

    // Add class based on completion status
    div.className = "task" + (task.completed ? " complete" : "");

    // Set task HTML content
    div.innerHTML = `
      <strong>${task.title}</strong><br>${task.priority} Priority<br>Date: ${
      task.dueDate.split("T")[0]
    }<br>
      Description: ${task.description || ""}
      <br>
      <div class="task-buttons">
        <button onclick="toggleComplete('${task._id}')">${
      task.completed ? "Undo" : "Complete"
    }</button>
        <button onclick="startEditTask('${task._id}')">Edit</button>
        <button onclick="deleteTask('${task._id}')">Delete</button>
      </div>
    `;

    // Add task to the DOM
    list.appendChild(div);
  });
}

// Gets the selected filter from dropdown and re-renders the task list
function filterTasks() {
  const value = document.getElementById("filter").value;
  renderTasks(value);
}

// Toggles the completed status of a task
async function toggleComplete(id) {
  const task = tasks.find((t) => t._id === id); // Find task by ID

  // Send PUT request to update task's completed status
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...task, completed: !task.completed }), // Toggle completion
  });

  // Refresh task list with current filter
  fetchTasks(document.getElementById("filter").value);
}

// Deletes a task by ID
async function deleteTask(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" }); // DELETE request
  fetchTasks(document.getElementById("filter").value); // Refresh task list
}

// Deletes all completed tasks
async function clearCompletedTasks() {
  await fetch(`${API_URL}/completed`, { method: "DELETE" }); // DELETE all completed
  fetchTasks(document.getElementById("filter").value); // Refresh task list
}

// Deletes all tasks after user confirms
async function clearAllTasks() {
  if (confirm("Are you sure you want to delete all tasks?")) {
    await fetch(API_URL, { method: "DELETE" }); // DELETE all tasks
    fetchTasks(); // Refresh task list
  }
}

// Prepares the form to edit an existing task
function startEditTask(id) {
  const task = tasks.find((t) => t._id === id); // Find task by ID

  // Populate form with existing task data
  document.getElementById("title").value = task.title;
  document.getElementById("dueDate").value = task.dueDate.split("T")[0]; // Format date
  document.getElementById("priority").value = task.priority;
  document.getElementById("description").value = task.description;

  // Override form submit to call updateTask instead of addTask
  document.querySelector(".task-form").onsubmit = (e) => updateTask(e, id);
}

// Submits the edited task to the backend and resets the form
async function updateTask(e, id) {
  e.preventDefault(); // Prevent form reload

  // Get updated values from form
  const title = document.getElementById("title").value;
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;
  const description = document.getElementById("description").value;

  // Send PUT request to update the task
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, dueDate, priority, description }),
  });

  // Reset form and restore original submit handler
  document.querySelector(".task-form").reset();
  document.querySelector(".task-form").onsubmit = addTask;

  // Refresh task list
  fetchTasks();
}

// Initial fetch when the page loads
fetchTasks();
