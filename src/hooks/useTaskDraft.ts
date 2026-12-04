// Хук черновика формы создания (доп. задание ЛР 2).
//
// В ЛР 3 изменилась одна строка: черновик считается пустым, только если пусты
// все три текстовых поля, включая новый срок.
//
// Правила черновика:
// - при открытии экрана ищем сохранённый черновик;
// - пока пользователь не решил, что с найденным черновиком делать, новый не пишем;
// - после успешного создания задачи черновик удаляем.

import { useCallback, useEffect, useState } from 'react';

import { clearDraft, loadDraft, saveDraft } from '../storage/draftStorage';
import { TaskFormValues } from '../types/task';

function isEmpty(values: TaskFormValues): boolean {
  return !values.title.trim() && !values.subject.trim() && !values.dueDate.trim();
}

export function useTaskDraft() {
  const [foundDraft, setFoundDraft] = useState<TaskFormValues | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadDraft().then((draft) => {
      if (!isMounted) return;
      setFoundDraft(draft);
      setIsLoaded(true);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Вызывается формой при каждом изменении поля.
  const handleValuesChange = useCallback(
    (values: TaskFormValues) => {
      if (!isLoaded || foundDraft) return;
      if (isEmpty(values)) {
        void clearDraft();
      } else {
        void saveDraft(values);
      }
    },
    [isLoaded, foundDraft],
  );

  // «Восстановить»: отдаём значения черновика экрану и убираем предложение.
  function restoreDraft(): TaskFormValues | null {
    const draft = foundDraft;
    setFoundDraft(null);
    return draft;
  }

  // «Удалить черновик».
  function discardDraft() {
    setFoundDraft(null);
    void clearDraft();
  }

  // Вызывается после успешного создания задачи.
  function removeDraft() {
    void clearDraft();
  }

  return { foundDraft, handleValuesChange, restoreDraft, discardDraft, removeDraft };
}
