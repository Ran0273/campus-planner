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
    create.mutate(input, {
      onSuccess: () => {
        removeDraft();
        router.back();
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
        isSubmitting={create.isPending}
        submitError={create.error ? getErrorMessage(create.error) : null}
      />
    </Screen>
  );
}
