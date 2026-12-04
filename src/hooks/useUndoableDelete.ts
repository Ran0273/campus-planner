import { useCallback, useEffect, useRef, useState } from 'react';

import { getErrorMessage } from '../api/client';
import { useCreateTaskMutation, useDeleteTaskMutation } from '../features/tasks/useTaskMutations';
import { confirmAction } from '../services/dialogs';
import { Task } from '../types/task';
import { taskToCreateInput } from '../utils/task';

export const UNDO_TIMEOUT_MS = 5000;

export function useUndoableDelete() {
  const deleteMutation = useDeleteTaskMutation();
  const createMutation = useCreateTaskMutation();
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  async function requestDelete(task: Task) {
    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return;

    setError(null);
    deleteMutation.mutate(task.id, {
      onSuccess: () => {
        clearTimer();
        setDeletedTask(task);
        timerRef.current = setTimeout(() => setDeletedTask(null), UNDO_TIMEOUT_MS);
      },
      onError: (mutationError) => setError(`Не удалось удалить: ${getErrorMessage(mutationError)}`),
    });
  }

  function undo() {
    if (!deletedTask) return;
    clearTimer();
    const task = deletedTask;
    setDeletedTask(null);
    createMutation.mutate(taskToCreateInput(task), {
      onError: (mutationError) => setError(`Не удалось вернуть задачу: ${getErrorMessage(mutationError)}`),
    });
  }

  return {
    requestDelete,
    deletedTask,
    undo,
    error,
    clearError: () => setError(null),
  };
}
