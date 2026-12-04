// Экран создания задачи — маршрут /task/new.
//
// Что изменилось с ЛР 2: разметка плашки черновика — в компоненте DraftBanner,
// каркас — Screen, задача создаётся через createTask из useTasks().
// Логика экрана (черновик, key формы, back) та же.

import { router } from 'expo-router';
import { useState } from 'react';

import DraftBanner from '../../../src/components/task/DraftBanner';
import TaskForm from '../../../src/components/task/TaskForm';
import Screen from '../../../src/components/ui/Screen';
import { useTaskDraft } from '../../../src/hooks/useTaskDraft';
import { useTasks } from '../../../src/hooks/useTasks';
import { CreateTaskInput, TaskFormValues } from '../../../src/types/task';

export default function NewTaskScreen() {
  const { createTask } = useTasks();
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
    createTask(input);
    removeDraft();
    router.back(); // сохраняем историю переходов — просто возвращаемся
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
      />
    </Screen>
  );
}
