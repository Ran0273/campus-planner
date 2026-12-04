// Удаление задачи с подтверждением и возможностью отмены (ЛР 5, пункт 4 + доп. задание).
//
// 1) Спрашиваем подтверждение (confirmAction → Alert).
// 2) Только после «Удалить» отправляем DELETE /tasks/:id (ЛР 7: мутация TanStack Query).
// 3) Удалённую задачу 5 секунд держим во временном состоянии, чтобы её можно было вернуть
//    кнопкой «Отменить». Задание разрешает хранить её только до конца сеанса.
//
// ЛР 7: сервер не умеет «восстанавливать» удалённое. Поэтому «Отменить» создаёт задачу
// заново (POST) с теми же названием, предметом, приоритетом, статусом и сроком.
// У неё будут новые id и дата создания — честное ограничение API.
// Ошибки сервера (сеть, 500) не теряются: хук отдаёт их в поле error, экран показывает.
//
// Логика вынесена в хук, а не написана на экране списка: экран только вызывает
// requestDelete и показывает плашку, если deletedTask не null.

import { useCallback, useEffect, useRef, useState } from 'react';

import { getErrorMessage } from '../api/client';
import { useCreateTaskMutation, useDeleteTaskMutation } from '../features/tasks/useTaskMutations';
import { confirmAction } from '../services/dialogs';
import { Task } from '../types/task';
import { taskToCreateInput } from '../utils/task';

// Сколько показывается кнопка «Отменить».
export const UNDO_TIMEOUT_MS = 5000;

export function useUndoableDelete() {
  const deleteMutation = useDeleteTaskMutation();
  const createMutation = useCreateTaskMutation();
  // Последняя удалённая задача. null — плашки «Отменить» нет.
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
  // ЛР 7: текст ошибки удаления или возврата (null — ошибки нет).
  const [error, setError] = useState<string | null>(null);
  // useRef — «ящик», содержимое которого переживает перерисовки, но его изменение
  // перерисовку не вызывает. Подходит для id таймера: он не влияет на то, что видно.
  // ReturnType<typeof setTimeout> — «тот тип, который возвращает setTimeout»
  // (в браузере и в React Native он разный, так TypeScript подставит правильный).
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  // Эффект без действия при монтировании, но с уборкой: при уходе с экрана
  // таймер отменяется, чтобы не менять состояние исчезнувшего компонента.
  useEffect(() => clearTimer, [clearTimer]);

  // ЛР 7: принимает задачу целиком (а не id): искать её в контексте больше негде.
  async function requestDelete(task: Task) {
    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return; // «Отмена» — ничего не делаем

    setError(null);
    // mutate(значение, { onSuccess, onError }) — колбэки только для этого вызова.
    // Плашку «Отменить» показываем только после ответа сервера: если удаление
    // не удалось, отменять нечего.
    deleteMutation.mutate(task.id, {
      onSuccess: () => {
        // Новое удаление заменяет предыдущее: старый таймер сбрасываем, запускаем новый.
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
    const task = deletedTask; // запоминаем до сброса состояния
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
