document.addEventListener('DOMContentLoaded', function() {
  // DOM Elements
  const input = document.getElementById('todo-input');
  const dueDate = document.getElementById('due-date');
  const priority = document.getElementById('priority');
  const addButton = document.getElementById('add-btn');
  const todoList = document.getElementById('todo-list');
  const allBtn = document.getElementById('all-btn');
  const activeBtn = document.getElementById('active-btn');
  const completedBtn = document.getElementById('completed-btn');
  const themeBtn = document.getElementById('theme-btn');
  let currentFilter = 'all';

  // Initialize
  loadTasks();
  updateDueDateMin();
  // Theme
  themeBtn.addEventListener('click', toggleTheme);
  // Filters
  allBtn.addEventListener('click', () => filterTasks('all'));
  activeBtn.addEventListener('click', () => filterTasks('active'));
  completedBtn.addEventListener('click', () => filterTasks('completed'));
  // Add Task
  addButton.addEventListener('click', addTask);
  input.addEventListener('keyup', function(e) {
    if (e.key === 'Enter') addTask();
  });

  function updateDueDateMin() {
    const today = new Date().toISOString().split('T')[0];
    dueDate.setAttribute('min', today);
  }

  function addTask() {
    if (input.value.trim() !== '') {
      const now = new Date();
      const due = dueDate.value || now.toISOString().split('T')[0];
      const prio = priority.value;
      // Create new task element
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.dataset.completed = 'false';
      li.dataset.priority = prio;
      li.innerHTML = `
        <span class="todo-text"></span>
        <div class="todo-details">
          <span class="due-date">Due: ${due}</span>
          <span class="priority ${prio}">${prio}</span>
        </div>
        <div class="todo-actions">
          <button class="edit-btn"><i class="fas fa-edit"></i></button>
          <button class="complete-btn"><i class="fas fa-check"></i></button>
          <button class="delete-btn"><i class="fas fa-trash"></i></button>
        </div>
      `;
      li.querySelector('.todo-text').textContent = input.value;
      // Add to list
      todoList.appendChild(li);
      // Enable event listeners
      enableTaskActions(li);
      // Save to localStorage
      saveTasks();
      // Clear input
      input.value = '';
      dueDate.value = '';
      // Filter (in case we left filtered view)
      filterTasks(currentFilter);
    }
  }

  function enableTaskActions(item) {
    const editBtn = item.querySelector('.edit-btn');
    const completeBtn = item.querySelector('.complete-btn');
    const deleteBtn = item.querySelector('.delete-btn');

    editBtn.addEventListener('click', function() {
      const textSpan = item.querySelector('.todo-text');
      const newText = prompt('Edit task:', textSpan.textContent);
      if (newText !== null && newText.trim() !== '') {
        textSpan.textContent = newText;
        saveTasks();
      }
    });

    completeBtn.addEventListener('click', function() {
      item.classList.toggle('completed');
      item.dataset.completed = item.classList.contains('completed').toString();
      saveTasks();
      filterTasks(currentFilter);
    });

    deleteBtn.addEventListener('click', function() {
      item.remove();
      saveTasks();
      filterTasks(currentFilter);
    });
  }

  function filterTasks(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${filter}-btn`).classList.add('active');
    document.querySelectorAll('.todo-item').forEach(item => {
      const isCompleted = item.classList.contains('completed');
      item.style.display = (filter === 'all') || (filter === 'active' && !isCompleted) || (filter === 'completed' && isCompleted) ? 'flex' : 'none';
    });
  }

  function saveTasks() {
    const tasks = [];
    document.querySelectorAll('.todo-item').forEach(task => {
      tasks.push({
        text: task.querySelector('.todo-text').textContent,
        completed: task.classList.contains('completed'),
        due: task.querySelector('.due-date').textContent.replace('Due: ', ''),
        priority: task.dataset.priority
      });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }

  function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `todo-item ${task.completed ? 'completed' : ''}`;
      li.dataset.completed = task.completed.toString();
      li.dataset.priority = task.priority;
      li.innerHTML = `
        <span class="todo-text">${task.text}</span>
        <div class="todo-details">
          <span class="due-date">Due: ${task.due}</span>
          <span class="priority ${task.priority}">${task.priority}</span>
        </div>
        <div class="todo-actions">
          <button class="edit-btn"><i class="fas fa-edit"></i></button>
          <button class="complete-btn"><i class="fas fa-check"></i></button>
          <button class="delete-btn"><i class="fas fa-trash"></i></button>
        </div>
      `;
      todoList.appendChild(li);
      enableTaskActions(li);
    });
    filterTasks(currentFilter);
  }

  function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const icon = themeBtn.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
  }

  // Load theme from localStorage
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    const icon = themeBtn.querySelector('i');
    icon.classList.remove('fa-moon');
    icon.classList.add('fa-sun');
  }
});
