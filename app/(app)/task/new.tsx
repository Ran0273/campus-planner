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
    router.back();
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
