import { useCallback, useEffect, useRef, useState } from 'react';

import { confirmAction } from '../services/dialogs';
import { Task } from '../types/task';
import { useTasks } from './useTasks';

export const UNDO_TIMEOUT_MS = 5000;

export function useUndoableDelete() {
  const { getTaskById, removeTask, restoreTask } = useTasks();
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  async function requestDelete(id: string) {
    const task = getTaskById(id);
    if (!task) return;

    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return;

    removeTask(id);

    clearTimer();
    setDeletedTask(task);
    timerRef.current = setTimeout(() => setDeletedTask(null), UNDO_TIMEOUT_MS);
  }

  function undo() {
    if (!deletedTask) return;
    clearTimer();
    restoreTask(deletedTask);
    setDeletedTask(null);
  }

  return { requestDelete, deletedTask, undo };
}
