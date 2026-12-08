import { ApiError } from './errors.js';

const FILTER_NAMES = ['completed', 'priority', 'categoryId', 'q'];
const ALLOWED_NAMES = new Set(FILTER_NAMES);
const PRIORITIES = new Set(['low', 'medium', 'high']);

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) return null;
  return value;
}

export function parseFilters(searchParams) {
  for (const name of searchParams.keys()) {
    if (!ALLOWED_NAMES.has(name)) {
      throw new ApiError(400, 'INVALID_QUERY', 'Неизвестный параметр запроса.');
    }
  }
  for (const name of FILTER_NAMES) {
    if (searchParams.getAll(name).length > 1) {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр запроса указан повторно.');
    }
  }

  let completed = null;
  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw !== 'true' && raw !== 'false') {
      throw new ApiError(400, 'INVALID_QUERY', 'Некорректный статус.');
    }
    completed = raw === 'true';
  }

  let priority = null;
  if (searchParams.has('priority')) {
    const raw = searchParams.get('priority');
    if (!PRIORITIES.has(raw)) {
      throw new ApiError(400, 'INVALID_QUERY', 'Некорректный приоритет.');
    }
    priority = raw;
  }

  let categoryId = null;
  if (searchParams.has('categoryId')) {
    const parsed = parsePositiveId(searchParams.get('categoryId'));
    if (parsed === null) {
      throw new ApiError(400, 'INVALID_QUERY', 'Некорректный идентификатор категории.');
    }
    categoryId = parsed;
  }

  let q = '';
  if (searchParams.has('q')) {
    q = searchParams.get('q').trim();
    if (q.length > 100) {
      throw new ApiError(400, 'INVALID_QUERY', 'Поисковый запрос длиннее 100 символов.');
    }
  }

  return { completed, priority, categoryId, q };
}
