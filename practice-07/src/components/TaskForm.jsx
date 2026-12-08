import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function createDraft(initialTask, categories) {
  if (initialTask) {
    return {
      title: initialTask.title,
      priority: initialTask.priority,
      categoryId: String(initialTask.categoryId),
    };
  }
  return {
    title: '',
    priority: 'medium',
    categoryId: String(categories[0]?.id ?? ''),
  };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => createDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  function change(event) {
    setDraft(previous => ({ ...previous, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setNotice('');
    setSaveError('');
    const result = validateTaskDraft(draft, categories);
    setErrors(result.valid ? {} : result.errors);
    if (!result.valid) return;
    const saved = onSave?.(result.value);
    if (saved) {
      setNotice(initialTask ? 'Изменения сохранены.' : 'Задача создана.');
      if (!initialTask) {
        setDraft(createDraft(null, categories));
        setErrors({});
      }
    } else {
      setSaveError('Сохранение не выполнено. Проверьте, что задача ещё есть в списке.');
    }
  }

  return (
    <section aria-label="Форма задачи">
      <h2>{initialTask ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form onSubmit={submit} noValidate>
        <label htmlFor="task-title">Название</label>
        <input
          id="task-title"
          name="title"
          value={draft.title}
          onChange={change}
          aria-invalid={Boolean(errors.title)}
          aria-describedby="task-title-error"
        />
        <p id="task-title-error" className="error">{errors.title}</p>
        <label htmlFor="task-priority">Приоритет</label>
        <select
          id="task-priority"
          name="priority"
          value={draft.priority}
          onChange={change}
          aria-invalid={Boolean(errors.priority)}
          aria-describedby="task-priority-error"
        >
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        <p id="task-priority-error" className="error">{errors.priority}</p>
        <label htmlFor="task-category">Категория</label>
        <select
          id="task-category"
          name="categoryId"
          value={draft.categoryId}
          onChange={change}
          aria-invalid={Boolean(errors.categoryId)}
          aria-describedby="task-category-error"
        >
          {categories.map(category => (
            <option key={category.id} value={String(category.id)}>{category.name}</option>
          ))}
        </select>
        <p id="task-category-error" className="error">{errors.categoryId}</p>
        <button type="submit">Сохранить</button>
        {initialTask && <button type="button" onClick={onCancel}>Отмена</button>}
      </form>
      {notice && <p role="status">{notice}</p>}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  );
}
