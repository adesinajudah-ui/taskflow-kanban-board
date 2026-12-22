// ---------- Constants ----------
const STATUSES = ['todo', 'doing', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];
const STORAGE_KEY = 'taskflow-tasks';
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

// ---------- DOM references ----------
const board = document.querySelector('.board');
const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const searchInput = document.getElementById('search-input');
const filterPriority = document.getElementById('filter-priority');
const importBtn = document.getElementById('import-btn');
const clearBtn = document.getElementById('clear-btn');
const statusMessage = document.getElementById('status-message');

// ---------- State ----------
// tasks is the single source of truth (and what gets saved).
// searchTerm and priorityFilter only change what is SHOWN, never the saved data.
let tasks = loadTasks();
let searchTerm = '';
let priorityFilter = 'all';
let messageTimer = null;

// ---------- Saving and loading ----------
function isValidTask(task) {
  return (
    task !== null &&
    typeof task === 'object' &&
    task.id !== undefined &&
    typeof task.title === 'string' &&
    STATUSES.includes(task.status) &&
    PRIORITIES.includes(task.priority)
  );
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return []; // nothing saved yet
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask); // ignore anything damaged
  } catch (error) {
    console.error('Could not load saved tasks:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save tasks:', error);
    showMessage('Your tasks could not be saved in this browser.', 'error');
  }
}

// ---------- Status message ----------
function showMessage(text, type, autoClear) {
  clearTimeout(messageTimer);
  statusMessage.textContent = text;
  statusMessage.className = 'status-message' + (type ? ' ' + type : '');

  if (autoClear) {
    messageTimer = setTimeout(function () {
      statusMessage.textContent = '';
      statusMessage.className = 'status-message';
    }, 4000);
  }
}

// ---------- Build one card ----------
function createCard(task) {
  const index = STATUSES.indexOf(task.status);

  const card = document.createElement('article');
  card.className = 'task-card';
  card.dataset.id = task.id;

  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title; // textContent keeps user input safe

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const priority = document.createElement('span');
  priority.className = `priority priority-${task.priority}`;
  priority.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

  const due = document.createElement('span');
  due.className = 'task-due';
  due.textContent = task.due ? `Due ${task.due}` : 'No due date';

  meta.append(priority, due);

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.innerHTML = `
    <button type="button" data-action="left" data-id="${task.id}" aria-label="Move left" ${index === 0 ? 'disabled' : ''}>←</button>
    <button type="button" data-action="right" data-id="${task.id}" aria-label="Move right" ${index === STATUSES.length - 1 ? 'disabled' : ''}>→</button>
    <button type="button" class="btn-delete" data-action="delete" data-id="${task.id}" aria-label="Delete task">Delete</button>
  `;

  card.append(title, meta, actions);
  return card;
}

// ---------- Which tasks match the search and filter? ----------
function getVisibleTasks() {
  const term = searchTerm.trim().toLowerCase();

  return tasks.filter(function (task) {
    const matchesSearch = task.title.toLowerCase().includes(term);
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });
}

// ---------- Redraw the board ----------
function render() {
  const visibleTasks = getVisibleTasks();
  const isFiltering = searchTerm.trim() !== '' || priorityFilter !== 'all';

  STATUSES.forEach(function (status) {
    const list = document.querySelector(`.task-list[data-status="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);

    const columnTasks = visibleTasks.filter(function (task) {
      return task.status === status;
    });

    list.innerHTML = '';

    if (columnTasks.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-message';
      empty.textContent = isFiltering ? 'No matching tasks' : 'No tasks here yet';
      list.appendChild(empty);
    } else {
      columnTasks.forEach(function (task) {
        list.appendChild(createCard(task));
      });
    }

    // The count always matches the cards you can see
    count.textContent = `(${columnTasks.length})`;
  });
}

// ---------- Add a task ----------
form.addEventListener('submit', function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (title === '') {
    titleInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    title: title,
    priority: prioritySelect.value,
    status: 'todo',
    due: ''
  });

  form.reset();
  prioritySelect.value = 'medium';
  titleInput.focus();
  saveTasks();
  render();
});

// ---------- Move and delete (event delegation) ----------
board.addEventListener('click', function (event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const task = tasks.find(function (t) { return Number(t.id) === id; });
  if (!task) return;

  if (action === 'left' || action === 'right') {
    const index = STATUSES.indexOf(task.status);
    const newIndex = action === 'left' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < STATUSES.length) {
      task.status = STATUSES[newIndex];
    }
  }

  if (action === 'delete') {
    if (!confirm(`Delete "${task.title}"?`)) return;
    tasks = tasks.filter(function (t) { return Number(t.id) !== id; });
  }

  saveTasks();
  render();
});

// ---------- Edit a title by double-clicking it ----------
board.addEventListener('dblclick', function (event) {
  const titleEl = event.target.closest('.task-title');
  if (!titleEl) return;

  const id = Number(titleEl.closest('.task-card').dataset.id);
  const task = tasks.find(function (t) { return Number(t.id) === id; });
  if (!task) return;

  const newTitle = prompt('Edit task title:', task.title);
  if (newTitle !== null && newTitle.trim() !== '') {
    task.title = newTitle.trim();
    saveTasks();
    render();
  }
});

// ---------- Search and priority filter ----------
searchInput.addEventListener('input', function () {
  searchTerm = searchInput.value;
  render(); // no saveTasks(): filtering never changes the data
});

filterPriority.addEventListener('change', function () {
  priorityFilter = filterPriority.value;
  render();
});

// ---------- Import sample tasks from the API ----------
async function importTasks() {
  importBtn.disabled = true;
  importBtn.textContent = 'Importing...';
  showMessage('Importing sample tasks...', 'info');

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const todos = await response.json();

    // Turn each API item into our task shape
    const imported = todos.map(function (todo, i) {
      return {
        id: Date.now() + i, // + i keeps every id unique
        title: todo.title,
        priority: 'medium', // the API has no priority, so use a default
        status: todo.completed ? 'done' : 'todo',
        due: ''
      };
    });

    tasks = tasks.concat(imported);
    saveTasks();
    render();
    showMessage(`Imported ${imported.length} sample tasks.`, 'success', true);
  } catch (error) {
    console.error('Import failed:', error);
    showMessage('Could not import tasks. Check your internet connection and try again.', 'error');
  } finally {
    importBtn.disabled = false;
    importBtn.textContent = 'Import sample tasks';
  }
}

importBtn.addEventListener('click', importTasks);

// ---------- Clear the board ----------
clearBtn.addEventListener('click', function () {
  if (tasks.length === 0) {
    showMessage('The board is already empty.', 'info', true);
    return;
  }
  if (!confirm('Remove ALL tasks from the board? This cannot be undone.')) return;

  tasks = [];
  saveTasks();
  render();
  showMessage('Board cleared.', 'success', true);
});

// ---------- First draw ----------
render();