const STATUSES = ['todo', 'doing', 'done'];


let tasks = [
  { id: 1, title: 'Design login page',     priority: 'high',   status: 'todo',  due: 'Dec 12' },
  { id: 2, title: 'Write project README',  priority: 'low',    status: 'todo',  due: 'Dec 15' },
  { id: 3, title: 'Plan database schema',  priority: 'medium', status: 'todo',  due: 'Dec 14' },
  { id: 4, title: 'Build navigation bar',  priority: 'medium', status: 'doing', due: 'Dec 10' },
  { id: 5, title: 'Fix mobile layout bug', priority: 'high',   status: 'doing', due: 'Dec 9' },
  { id: 6, title: 'Set up Git repository', priority: 'low',    status: 'done',  due: 'Dec 6' }
];

const board = document.querySelector('.board');
const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');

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

// ---------- Redraw the whole board from the array ----------
function render() {
  STATUSES.forEach(function (status) {
    const list = document.querySelector(`.task-list[data-status="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);

    const columnTasks = tasks.filter(function (task) {
      return task.status === status;
    });

    list.innerHTML = '';
    columnTasks.forEach(function (task) {
      list.appendChild(createCard(task));
    });

    count.textContent = `(${columnTasks.length})`;
  });
}

// ---------- Add a task ----------
form.addEventListener('submit', function (event) {
  event.preventDefault(); // stop the page reloading

  const title = titleInput.value.trim();
  if (title === '') {
    titleInput.focus();
    return; // ignore empty titles
  }

  tasks.push({
    id: Date.now(),
    title: title,
    priority: prioritySelect.value,
    status: 'todo',
    due: ''
  });

  form.reset();
  prioritySelect.value = 'medium'; // reset() would go back to the HTML default, this keeps it explicit
  titleInput.focus();
  render();
});

// ---------- Move and delete (event delegation) ----------
// One listener on the board handles every button, even ones created later.
board.addEventListener('click', function (event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const task = tasks.find(function (t) { return t.id === id; });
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
    tasks = tasks.filter(function (t) { return t.id !== id; });
  }

  render();
});


board.addEventListener('dblclick', function (event) {
  const titleEl = event.target.closest('.task-title');
  if (!titleEl) return;

  const id = Number(titleEl.closest('.task-card').dataset.id);
  const task = tasks.find(function (t) { return t.id === id; });

  const newTitle = prompt('Edit task title:', task.title);
  if (newTitle !== null && newTitle.trim() !== '') {
    task.title = newTitle.trim();
    render();
  }
});

render(); 