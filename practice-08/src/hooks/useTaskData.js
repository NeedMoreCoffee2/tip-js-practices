import { useEffect, useRef, useState } from 'react';

let k = 1;

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const mutationRef = useRef(null);
  const mountedRef = useRef(false);
  const { q, completed, priority, categoryId } = filters;

  console.log(status, snapshot.tasks.length); // временный вывод в консоль

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mutationRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    async function load() {
      try {
        const next = await api.loadInitialData(
          { q, completed, priority, categoryId },
          { signal: controller.signal },
        );
        if (!active) return;
        setSnapshot(next);
        setStatus('ready');
        setError(null);
      } catch (loadError) {
        if (!active || controller.signal.aborted) return;
        setStatus('error');
        setError(loadError);
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  async function mutate(operation) {
    if (!mountedRef.current || mutationRef.current) return false;
    const controller = new AbortController();
    mutationRef.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await operation(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return false;
      setRevision(value => value + 1);
      return true;
    } catch (mutationFailure) {
      if (!mountedRef.current || controller.signal.aborted) return false;
      setMutationError(mutationFailure);
      return false;
    } finally {
      if (mutationRef.current === controller) {
        mutationRef.current = null;
        if (mountedRef.current) setPending(false);
      }
    }
  }

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh() {
      setRevision(value => value + 1);
    },
    saveTask(id, value) {
      return mutate(signal => (
        id == null
          ? api.createTask(value, { signal })
          : api.updateTask(id, value, { signal })
      ));
    },
    toggleTask(task) {
      return mutate(signal => api.setTaskCompleted(task.id, !task.completed, { signal }));
    },
    deleteTask(id) {
      return mutate(signal => api.deleteTask(id, { signal }));
    },
    resetData() {
      return mutate(signal => api.resetDemoData({ signal }));
    },
  };
}
