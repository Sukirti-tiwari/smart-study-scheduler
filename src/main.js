import './style.css';
import { Scheduler } from './lib/scheduler.js';
import { PomodoroTimer } from './lib/timer.js';

// State Management
let tasks = JSON.parse(localStorage.getItem('study-tasks')) || [];
const scheduler = new Scheduler();

// DOM Elements
const taskForm = document.getElementById('task-form');
const scheduleContainer = document.getElementById('schedule-container');
const optimizeBtn = document.getElementById('optimize-btn');
const timerDisplay = document.getElementById('timer-display');
const startTimerBtn = document.getElementById('start-timer');
const startText = document.getElementById('start-text');
const resetTimerBtn = document.getElementById('reset-timer');

// Initialize Icons
function updateIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
updateIcons();

const timer = new PomodoroTimer(
  (formattedTime) => {
    timerDisplay.textContent = formattedTime;
  },
  () => {
    alert('Focus session complete! Take a break.');
    startText.textContent = 'Start';
    startTimerBtn.querySelector('i').setAttribute('data-lucide', 'play');
    timerDisplay.classList.remove('pulse-timer');
    updateIcons();
  }
);

function saveTasks() {
  localStorage.setItem('study-tasks', JSON.stringify(tasks));
}

function createTaskElement(item, index) {
  const div = document.createElement('div');
  div.className = 'schedule-item';
  div.style.animationDelay = `${index * 0.1}s`;
  div.innerHTML = `
    <div style="flex: 1;">
      <h4 style="margin-bottom: 0.25rem; font-weight: 700;">${item.name}</h4>
      <div style="display: flex; gap: 1rem; align-items: center; margin-top: 0.5rem;">
        <span class="time-badge">${item.startTime} - ${item.endTime}</span>
        <span style="font-size: 0.8rem; color: var(--text-dim);">
          Difficulty: <span style="color: hsl(var(--warning));">${item.difficulty}</span>
        </span>
        <span style="font-size: 0.8rem; color: var(--text-dim); margin-left: auto;">
          Score: <span style="color: hsl(var(--primary)); font-weight: 600;">${(item.priorityScore * 100).toFixed(0)}%</span>
        </span>
      </div>
    </div>
    <button class="delete-btn" data-id="${item.id}" style="background: hsla(var(--error) / 0.1); color: hsl(var(--error)); padding: 0.5rem; width: 32px; height: 32px; border-radius: 8px;">
      <i data-lucide="x"></i>
    </button>
  `;

  div.querySelector('.delete-btn').onclick = () => {
    div.style.opacity = '0';
    div.style.transform = 'scale(0.9)';
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== item.id);
      saveTasks();
      renderSchedule();
    }, 300);
  };

  return div;
}

function renderSchedule() {
  const schedule = scheduler.generateSchedule(tasks);
  scheduleContainer.innerHTML = '';
  
  if (schedule.length === 0) {
    scheduleContainer.innerHTML = `
      <div class="empty-state" style="text-align: center; color: var(--text-dim); margin-top: 4rem;">
        <p>Your schedule is empty. Add some tasks to get started!</p>
      </div>
    `;
    return;
  }

  schedule.forEach((item, index) => {
    scheduleContainer.appendChild(createTaskElement(item, index));
  });

  updateIcons();
}

taskForm.onsubmit = (e) => {
  e.preventDefault();
  const newTask = {
    id: Date.now().toString(),
    name: document.getElementById('task-name').value,
    difficulty: parseInt(document.getElementById('task-difficulty').value),
    deadline: document.getElementById('task-deadline').value,
    createdAt: new Date().toISOString()
  };
  
  tasks.push(newTask);
  saveTasks();
  taskForm.reset();
  renderSchedule();
};

optimizeBtn.onclick = () => {
  renderSchedule();
  optimizeBtn.style.transform = 'scale(0.95)';
  setTimeout(() => optimizeBtn.style.transform = 'scale(1)', 100);
};

startTimerBtn.onclick = () => {
  if (timer.isRunning) {
    timer.stop();
    startText.textContent = 'Start';
    startTimerBtn.querySelector('i').setAttribute('data-lucide', 'play');
    timerDisplay.classList.remove('pulse-timer');
  } else {
    timer.start();
    startText.textContent = 'Pause';
    startTimerBtn.querySelector('i').setAttribute('data-lucide', 'pause');
    timerDisplay.classList.add('pulse-timer');
  }
  updateIcons();
};

resetTimerBtn.onclick = () => {
  timer.reset();
  startText.textContent = 'Start';
  startTimerBtn.querySelector('i').setAttribute('data-lucide', 'play');
  timerDisplay.classList.remove('pulse-timer');
  updateIcons();
};

renderSchedule();
