// Хук черновика формы создания (дополнительное задание ЛР 2).
//
// Свой хук — способ вынести логику из экрана. Экран создания задачи
// (app/task/new.tsx) просто вызывает useTaskDraft() и получает готовые
// значения и функции, а вся работа с хранилищем спрятана здесь.
//
// Правила черновика:
// - при открытии экрана ищем сохранённый черновик;
// - пока пользователь не решил, что с найденным черновиком делать, новый не пишем
//   (иначе первая же буква в форме затрёт старый черновик);
// - после успешного создания задачи черновик удаляем.

import { useCallback, useEffect, useState } from 'react';

import { clearDraft, loadDraft, saveDraft } from '../storage/draftStorage';
import { TaskFormValues } from '../types/task';

function isEmpty(values: TaskFormValues): boolean {
  return values.title.trim() === '' && values.subject.trim() === '';
}

export function useTaskDraft() {
  // Найденный черновик, о котором ещё не спросили пользователя. null — нет такого.
  const [foundDraft, setFoundDraft] = useState<TaskFormValues | null>(null);
  // Закончилось ли чтение хранилища. До этого ничего не сохраняем.
  const [isLoaded, setIsLoaded] = useState(false);

  // Один раз при открытии экрана читаем черновик (как чтение темы в ThemeContext).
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
  // useCallback запоминает функцию между перерисовками и создаёт новую, только
  // когда меняется что-то из списка зависимостей [isLoaded, foundDraft].
  const handleValuesChange = useCallback(
    (values: TaskFormValues) => {
      if (!isLoaded || foundDraft) return; // ещё читаем или ждём решения пользователя
      if (isEmpty(values)) {
        void clearDraft(); // поля очистили — черновик не нужен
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

  // Хук возвращает объект — экран забирает из него нужное деструктуризацией.
  return { foundDraft, handleValuesChange, restoreDraft, discardDraft, removeDraft };
}
