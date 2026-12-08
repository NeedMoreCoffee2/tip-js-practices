const PRIORITIES = new Set(['low', 'medium', 'high']);

function parseCategoryId(raw, categories) {
  let numeric = raw;
  if (typeof raw === 'string') {
    if (!/^[1-9]\d*$/.test(raw)) return null;
    numeric = Number(raw);
  }
  if (typeof numeric !== 'number' || !Number.isSafeInteger(numeric)) return null;
  if (!categories.some(category => category.id === numeric)) return null;
  return numeric;
}

export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  if (typeof draft?.title !== 'string' || title.length < 1 || title.length > 100) {
    errors.title = 'Название должно содержать от 1 до 100 символов.';
  }
  if (!PRIORITIES.has(draft?.priority)) {
    errors.priority = 'Выберите приоритет: низкий, средний или высокий.';
  }
  const categoryId = parseCategoryId(draft?.categoryId, categories ?? []);
  if (categoryId === null) {
    errors.categoryId = 'Выберите существующую категорию.';
  }
  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    value: {
      title,
      priority: draft?.priority,
      categoryId: valid ? categoryId : draft?.categoryId,
    },
    errors: valid ? {} : errors,
  };
}

export function selectTasks(tasks, filters) {
  const query = String(filters?.q ?? '').trim().toLocaleLowerCase('ru-RU');
  return tasks.filter(task => {
    if (query && !task.title.toLocaleLowerCase('ru-RU').includes(query)) return false;
    if (filters.completed === 'true' && task.completed !== true) return false;
    if (filters.completed === 'false' && task.completed !== false) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.categoryId && String(task.categoryId) !== String(filters.categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

function isUsableId(id) {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0;
}

export function addTask(tasks, value, id) {
  if (!isUsableId(id) || tasks.some(task => task.id === id)) {
    throw new Error('Идентификатор задачи должен быть свободным положительным целым числом.');
  }
  return [...tasks, {
    id,
    title: value.title,
    priority: value.priority,
    categoryId: value.categoryId,
    completed: false,
  }];
}

export function updateTask(tasks, id, value) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id
    ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId }
    : task);
}

export function toggleTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.filter(task => task.id !== id);
}
