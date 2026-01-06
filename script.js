// ---------- DATA ----------
let tasks = [];
let selectedIndex = -1;

let mode = "work";
const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

let timeLeft = WORK_TIME;
let timerId = null;
let isRunning = false;

// ---------- DOM ----------
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const timelineFill = document.getElementById("timelineFill");

const startPauseBtn = document.getElementById("startPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const taskListEl = document.getElementById("taskList");
const tasksCountEl = document.getElementById("tasksCount");
const currentTaskNameEl = document.getElementById("currentTaskName");
const taskIndexLabelEl = document.getElementById("taskIndexLabel");

const progressPercentEl = document.getElementById("progressPercent");
const progressLabelEl = document.getElementById("progressLabel");
const dateLabelEl = document.getElementById("dateLabel");
const clearAllBtn = document.getElementById("clearAllBtn");
const resetBtn = document.getElementById("resetBtn");



// modal
const taskModal = document.getElementById("taskModal");
const addTaskBtn = document.getElementById("addTaskBtn");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const taskTitleInput = document.getElementById("taskTitleInput");
const taskDescInput = document.getElementById("taskDescInput");
const sessionCountEl = document.getElementById("sessionCount");
const minusSessionBtn = document.getElementById("minusSession");
const plusSessionBtn = document.getElementById("plusSession");
const catBtns = document.querySelectorAll(".cat-btn");


const modeBtns = document.querySelectorAll(".mode-btn");

// ---------- TIMER ----------

clearAllBtn.addEventListener("click", () => {
  if (!tasks.length) return;
  const ok = confirm("Delete all tasks?");
  if (!ok) return;
  tasks = [];
  selectedIndex = -1;
  renderTasks();
  updateCurrentTaskBox();
  updateProgress();
});

// reset timer
function resetTimer() {
  pauseTimer();
  timeLeft = mode === "work" ? WORK_TIME : BREAK_TIME;
  updateTimerUI();
}
resetBtn.addEventListener("click", resetTimer);


function updateTimerUI() {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  minutesEl.textContent = String(mins).padStart(2, "0");
  secondsEl.textContent = String(secs).padStart(2, "0");

  const total = mode === "work" ? WORK_TIME : BREAK_TIME;
  const percent = 100 - Math.round((timeLeft / total) * 100);
  timelineFill.style.width = `${percent}%`;
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  startPauseBtn.textContent = "Pause";

  timerId = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerUI();
    } else {
      clearInterval(timerId);
      isRunning = false;
      startPauseBtn.textContent = "Start";
      alert("Time is up!");
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;
  clearInterval(timerId);
  isRunning = false;
  startPauseBtn.textContent = "Start";
}

function resetTimer() {
  pauseTimer();
  timeLeft = mode === "work" ? WORK_TIME : BREAK_TIME;
  updateTimerUI();
}

// TASKS & PROGRESS 

function renderTasks() {
  taskListEl.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task-row";

    const status = document.createElement("div");
    status.className =
      "task-status" + (task.completed ? "" : " pending");
    status.textContent = task.completed ? "✓" : "";

    const icon = document.createElement("div");
    icon.className = "task-cat-pill";

    const emojiMap = {
      Work: "💼",
      Play: "🎮",
      Food: "🍔",
      Learn: "📚",
      Sport: "🏃‍♂️",
      Others: "📁",
    };
    const bgMap = {
      Work: "#fee2e2",
      Play: "#e0f2fe",
      Food: "#fef3c7",
      Learn: "#e0f2fe",
      Sport: "#dcfce7",
      Others: "#e5e7eb",
    };

    icon.textContent = emojiMap[task.category] || emojiMap["Others"];
    icon.style.backgroundColor = bgMap[task.category] || bgMap["Others"];

    const info = document.createElement("div");
    info.className = "task-main";

    const title = document.createElement("span");
    title.className = "task-main-title";
    title.textContent = task.title;

    const sub = document.createElement("span");
    sub.className = "task-main-sub";
    sub.textContent = `${task.category} • Session ${task.doneSessions}/${task.sessions}`;

    info.appendChild(title);
    info.appendChild(sub);

    const time = document.createElement("span");
    time.className = "task-time";
    time.textContent = task.time ?? "—";

    const delBtn = document.createElement("button");
    delBtn.className = "task-del-btn";
    delBtn.textContent = "🗑";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      tasks.splice(index, 1);
      if (selectedIndex === index) selectedIndex = -1;
      renderTasks();
      updateCurrentTaskBox();
      updateProgress();
    });

    li.appendChild(status);   
    li.appendChild(icon);     
    li.appendChild(info);    
    li.appendChild(time);    
    li.appendChild(delBtn);   

    li.addEventListener("click", () => {
      selectedIndex = index;
      updateCurrentTaskBox();
    });

    status.addEventListener("click", (e) => {
      e.stopPropagation();
      task.completed = !task.completed;
      renderTasks();
      updateProgress();
    });

    taskListEl.appendChild(li);
  });

  tasksCountEl.textContent = `(${tasks.length} Tasks)`;
}



function updateCurrentTaskBox() {
  if (selectedIndex === -1 || !tasks[selectedIndex]) {
    currentTaskNameEl.textContent = "No task selected";
    taskIndexLabelEl.textContent = "#0";
    return;
  }
  currentTaskNameEl.textContent = tasks[selectedIndex].title;
  taskIndexLabelEl.textContent = `#${selectedIndex + 1}`;
}

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;

  if (!total) {
    progressPercentEl.textContent = "0%";
    progressLabelEl.textContent = "0 / 0 Tasks was done";
    document.querySelector(".progress-ring").style.background =
      "conic-gradient(#a855f7 0deg, #e5e7eb 0deg)";
    return;
  }

  const percent = Math.round((done / total) * 100);
  progressPercentEl.textContent = `${percent}%`;
  progressLabelEl.textContent = `${done} / ${total} Tasks was done`;

  const angle = (percent / 100) * 360;
  document.querySelector(
    ".progress-ring"
  ).style.background = `conic-gradient(#a855f7 0deg, #a855f7 ${angle}deg, #e5e7eb ${angle}deg)`;
}

// ---------- MODAL ----------

function openModal() {
  taskModal.classList.remove("hidden");
  taskTitleInput.value = "";
  taskDescInput.value = "";
  sessionCountEl.textContent = "1";
  catBtns.forEach((b) => b.classList.remove("active"));
  catBtns[0].classList.add("active");
  taskTitleInput.focus();
}

function closeModal() {
  taskModal.classList.add("hidden");
}

addTaskBtn.addEventListener("click", openModal);
cancelTaskBtn.addEventListener("click", closeModal);

catBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    catBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

minusSessionBtn.addEventListener("click", () => {
  let n = parseInt(sessionCountEl.textContent, 10);
  if (n > 1) {
    sessionCountEl.textContent = String(n - 1);
  }
});

plusSessionBtn.addEventListener("click", () => {
  let n = parseInt(sessionCountEl.textContent, 10);
  sessionCountEl.textContent = String(n + 1);
});

taskModal.addEventListener("click", (e) => {
  if (e.target === taskModal) closeModal();
});

saveTaskBtn.addEventListener("click", () => {
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const activeCat = Array.from(catBtns).find((b) =>
    b.classList.contains("active")
  );
  const category = activeCat ? activeCat.dataset.cat : "Work";
  const sessions = parseInt(sessionCountEl.textContent, 10);

  const newTask = {
    title,
    desc: taskDescInput.value.trim(),
    category,
    sessions,
    doneSessions: 0,
    completed: false,
    time: "",
  };

  tasks.push(newTask);
  renderTasks();
  closeModal();
});


function openModal() {
  taskModal.classList.remove("hidden");
  taskTitleInput.value = "";
  taskDescInput.value = "";
  sessionCountEl.textContent = "1";
  catBtns.forEach((b) => b.classList.remove("active"));
  catBtns[0].classList.add("active");
  taskTitleInput.focus();
}






// ---------- MODE & NAVIGATION ----------

modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mode = btn.dataset.mode;
    resetTimer();
  });
});

startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

prevBtn.addEventListener("click", () => {
  if (!tasks.length) return;
  if (selectedIndex <= 0) selectedIndex = tasks.length - 1;
  else selectedIndex--;
  updateCurrentTaskBox();
});

nextBtn.addEventListener("click", () => {
  if (!tasks.length) return;
  if (selectedIndex >= tasks.length - 1) selectedIndex = 0;
  else selectedIndex++;
  updateCurrentTaskBox();
});

// ---------- INIT ----------

function setToday() {
  const d = new Date();
  const options = { weekday: "short", day: "2-digit", month: "short", year: "numeric" };
  dateLabelEl.textContent = d.toLocaleDateString("en-GB", options) + " - " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function init() {
  timeLeft = WORK_TIME;
  updateTimerUI();
  updateCurrentTaskBox();
  updateProgress();
  setToday();
}

init();
