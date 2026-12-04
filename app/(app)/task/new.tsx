// Экран создания задачи — маршрут /task/new.
//
// Что изменилось с ЛР 2: разметка плашки черновика — в компоненте DraftBanner,
// каркас — Screen, задача создаётся через createTask из useTasks().
// Логика экрана (черновик, key формы, back) та же.
//
// ЛР 7: задача создаётся мутацией (POST /tasks). Назад и удаление черновика —
// только после ответа сервера: если запрос упал, введённые данные остаются в форме.

import { router } from 'expo-router';
import { useState } from 'react';

import { getErrorMessage } from '../../../src/api/client';
import DraftBanner from '../../../src/components/task/DraftBanner';
import TaskForm from '../../../src/components/task/TaskForm';
import Screen from '../../../src/components/ui/Screen';
import { useCreateTaskMutation } from '../../../src/features/tasks/useTaskMutations';
import { useTaskDraft } from '../../../src/hooks/useTaskDraft';
import { CreateTaskInput, TaskFormValues } from '../../../src/types/task';

export default function NewTaskScreen() {
  const create = useCreateTaskMutation();
  const { foundDraft, handleValuesChange, restoreDraft, discardDraft, removeDraft } = useTaskDraft();

  // При восстановлении черновика пересоздаём форму с новыми начальными значениями:
  // смена key заставляет React смонтировать компонент заново.
  const [formKey, setFormKey] = useState(0);
  const [initialValues, setInitialValues] = useState<TaskFormValues | undefined>(undefined);

  function handleRestore() {
    const draft = restoreDraft();
    if (draft) {
      setInitialValues(draft);
      setFormKey((key) => key + 1);
    }
  }

  function handleSubmit(input: CreateTaskInput) {
    // mutate(данные, { onSuccess }) — onSuccess вызовется, когда сервер ответит 200.
    create.mutate(input, {
      onSuccess: () => {
        removeDraft(); // задача создана — черновик больше не нужен
        router.back(); // сохраняем историю переходов — просто возвращаемся
      },
    });
  }

  return (
    <Screen scroll>
      {foundDraft && (
        <DraftBanner draft={foundDraft} onRestore={handleRestore} onDiscard={discardDraft} />
      )}
      <TaskForm
        key={formKey}
        initialValues={initialValues}
        submitLabel="Создать"
        onSubmit={handleSubmit}
        onValuesChange={handleValuesChange}
        isSubmitting={create.isPending} // «Сохранение…», кнопка заблокирована
        submitError={create.error ? getErrorMessage(create.error) : null}
      />
    </Screen>
  );
}
