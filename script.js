const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");

const toggleModalButton = document.querySelector("#toggle-modal");
const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");
const addTaskButton = document.querySelector("#add-new-task");

let dragElement = null;

/* ================= LOCAL STORAGE ================= */
function getTasks() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function saveTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* ================= DRAG EVENTS ================= */
function addDragEventsOnTask(task) {
  task.addEventListener("dragstart", () => {
    dragElement = task;
  });

  task.addEventListener("dragend", () => {
    dragElement = null;
  });
}

/* ================= COUNT ================= */
function updateCount() {
  [todo, progress, done].forEach(col => {
    col.querySelector(".heading .right").innerText =
      col.querySelectorAll(".task").length;
  });
}

/* ================= CREATE TASK ELEMENT ================= */
function createTaskElement(taskObj) {
  const div = document.createElement("div");
  div.classList.add("task");
  div.setAttribute("draggable", "true");
  div.dataset.id = taskObj.id;

  div.innerHTML = `
    <h2>${taskObj.title}</h2>
    <p>${taskObj.desc}</p>
    <button>Delete</button>
  `;

  div.querySelector("button").addEventListener("click", () => {
    deleteTask(taskObj.id);
  });

  addDragEventsOnTask(div);
  return div;
}

/* ================= LOAD TASKS ================= */
function loadTasks() {
  const tasks = getTasks();

  tasks.forEach(task => {
    const taskEl = createTaskElement(task);

    if (task.status === "todo") todo.appendChild(taskEl);
    if (task.status === "progress") progress.appendChild(taskEl);
    if (task.status === "done") done.appendChild(taskEl);
  });

  updateCount();
}

loadTasks();

/* ================= DELETE ================= */
function deleteTask(id) {
  let tasks = getTasks();
  tasks = tasks.filter(task => task.id !== id);
  saveTasks(tasks);
  location.reload();
}

/* ================= COLUMN DRAG ================= */
function addDragEventsOnColumn(column, status) {
  column.addEventListener("dragover", e => e.preventDefault());

  column.addEventListener("drop", () => {
    if (!dragElement) return;

    column.appendChild(dragElement);

    const id = dragElement.dataset.id;
    const tasks = getTasks();

    tasks.forEach(task => {
      if (task.id === id) {
        task.status = status;
      }
    });

    saveTasks(tasks);
    updateCount();
  });
}

addDragEventsOnColumn(todo, "todo");
addDragEventsOnColumn(progress, "progress");
addDragEventsOnColumn(done, "done");

/* ================= MODAL ================= */
toggleModalButton.addEventListener("click", () => {
  modal.classList.add("active");
});

modalBg.addEventListener("click", () => {
  modal.classList.remove("active");
});

/* ================= ADD TASK ================= */
addTaskButton.addEventListener("click", () => {
  const title = document.querySelector("#task-title-input").value;
  const desc = document.querySelector("#task-desc-input").value;

  if (!title || !desc) {
    alert("Please fill all fields");
    return;
  }

  const tasks = getTasks();

  const newTask = {
    id: Date.now().toString(),
    title,
    desc,
    status: "todo"
  };

  tasks.push(newTask);
  saveTasks(tasks);

  const taskEl = createTaskElement(newTask);
  todo.appendChild(taskEl);

  updateCount();
  modal.classList.remove("active");
});
