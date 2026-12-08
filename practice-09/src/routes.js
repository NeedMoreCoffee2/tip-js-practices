import { Router } from 'express';
import { ApiError } from './errors.js';
import { parseFilters, parsePositiveId } from './validation.js';

function rejectMethod(req, res, next) {
  res.set('Allow', 'GET, HEAD, OPTIONS');
  next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
}

export function createRouter(store) {
  const router = Router({ caseSensitive: true });

  router.get('/health', (req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get('/tasks', (req, res) => {
    const url = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(url.searchParams);
    const data = store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      throw new ApiError(400, 'INVALID_ID', 'Некорректный идентификатор задачи.');
    }
    const task = store.getTask(id);
    if (!task) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    }
    res.json({ data: task });
  });

  router.all('/health', rejectMethod);
  router.all('/categories', rejectMethod);
  router.all('/tasks', rejectMethod);
  router.all('/tasks/:id', rejectMethod);

  return router;
}
