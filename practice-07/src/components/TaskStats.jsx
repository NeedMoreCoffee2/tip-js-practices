export default function TaskStats({ stats }) {
  const safe = stats ?? { total: 0, completed: 0, active: 0 };
  return (
    <section aria-label="Статистика">
      <h2>Статистика</h2>
      <p>Всего: {safe.total}. Выполнено: {safe.completed}. В работе: {safe.active}.</p>
    </section>
  );
}
