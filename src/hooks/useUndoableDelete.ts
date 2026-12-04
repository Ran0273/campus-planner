// Удаление задачи с подтверждением и возможностью отмены (ЛР 5, пункт 4 + доп. задание).
//
// 1) Спрашиваем подтверждение (confirmAction → Alert).
// 2) Только после «Удалить» вызываем removeTask(id).
// 3) Удалённую задачу 5 секунд держим во временном состоянии, чтобы её можно было вернуть
//    кнопкой «Отменить». Задание разрешает хранить её только до конца сеанса.
//
// Логика вынесена в хук, а не написана на экране списка: экран только вызывает
// requestDelete и показывает плашку, если deletedTask не null.

import { useCallback, useEffect, useRef, useState } from 'react';

import { confirmAction } from '../services/dialogs';
import { Task } from '../types/task';
import { useTasks } from './useTasks';

// Сколько показывается кнопка «Отменить».
export const UNDO_TIMEOUT_MS = 5000;

export function useUndoableDelete() {
  const { getTaskById, removeTask, restoreTask } = useTasks();
  // Последняя удалённая задача. null — плашки «Отменить» нет.
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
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

  // async — функция ждёт ответ пользователя через await.
  async function requestDelete(id: string) {
    const task = getTaskById(id);
    if (!task) return;

    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return; // «Отмена» — ничего не делаем

    removeTask(id);

    // Новое удаление заменяет предыдущее: старый таймер сбрасываем, запускаем новый.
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
