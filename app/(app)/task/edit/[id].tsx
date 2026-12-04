import { router, useLocalSearchParams } from 'expo-router';

import { ApiError, getErrorMessage } from '../../../../src/api/client';
import TaskForm from '../../../../src/components/task/TaskForm';
import TaskNotFound from '../../../../src/components/task/TaskNotFound';
import EmptyState from '../../../../src/components/ui/EmptyState';
import LoadingState from '../../../../src/components/ui/LoadingState';
import Screen from '../../../../src/components/ui/Screen';
import { useUpdateTaskMutation } from '../../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../../src/features/tasks/useTasksQuery';
import { TaskRouteParams } from '../../../../src/types/navigation';
import { CreateTaskInput } from '../../../../src/types/task';
import { taskToFormValues } from '../../../../src/utils/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const taskQuery = useTaskQuery(id);
  const update = useUpdateTaskMutation();

  if (taskQuery.isPending) {
    return (
      <Screen>
        <LoadingState text="Загружаем задачу…" />
      </Screen>
    );
  }

  if (taskQuery.isError) {
    if (taskQuery.error instanceof ApiError && taskQuery.error.status === 404) {
      return (
        <Screen>
          <TaskNotFound />
        </Screen>
      );
    }
    return (
      <Screen>
        <EmptyState
          icon="cloud-offline-outline"
          title="Не удалось загрузить задачу"
          description={getErrorMessage(taskQuery.error)}
          actionLabel="Повторить"
          onAction={() => void taskQuery.refetch()}
        />
      </Screen>
    );
  }

  const task = taskQuery.data;

  function handleSubmit(input: CreateTaskInput) {
    update.mutate({ id: task.id, input }, { onSuccess: () => router.back() });
  }

  return (
    <Screen scroll>
      <TaskForm
        initialValues={taskToFormValues(task)}
        submitLabel="Сохранить"
        onSubmit={handleSubmit}
        isSubmitting={update.isPending}
        submitError={update.error ? getErrorMessage(update.error) : null}
      />
    </Screen>
  );
}
