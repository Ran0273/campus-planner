import { router, useLocalSearchParams } from 'expo-router';

import { ApiError, getErrorMessage } from '../../../src/api/client';
import TaskDetailsCard from '../../../src/components/task/TaskDetailsCard';
import TaskNotFound from '../../../src/components/task/TaskNotFound';
import AppButton from '../../../src/components/ui/AppButton';
import EmptyState from '../../../src/components/ui/EmptyState';
import ErrorBanner from '../../../src/components/ui/ErrorBanner';
import LoadingState from '../../../src/components/ui/LoadingState';
import Screen from '../../../src/components/ui/Screen';
import { useDeleteTaskMutation, useToggleTaskStatus } from '../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../src/features/tasks/useTasksQuery';
import { routes } from '../../../src/navigation/routes';
import { confirmAction } from '../../../src/services/dialogs';
import { TaskRouteParams } from '../../../src/types/navigation';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const taskQuery = useTaskQuery(id);
  const toggle = useToggleTaskStatus();
  const deletion = useDeleteTaskMutation();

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
  const isBusy = toggle.isPending || deletion.isPending;
  const mutationError = toggle.error ?? deletion.error;

  async function handleDelete() {
    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return;
    deletion.mutate(task.id, { onSuccess: () => router.back() });
  }

  return (
    <Screen scroll>
      <TaskDetailsCard task={task} />
      {mutationError && <ErrorBanner message={getErrorMessage(mutationError)} />}
      <AppButton
        title={
          toggle.isPending
            ? 'Сохранение…'
            : task.status === 'completed'
              ? 'Вернуть в активные'
              : 'Отметить выполненной'
        }
        icon={task.status === 'completed' ? 'refresh' : 'checkmark'}
        loading={toggle.isPending}
        disabled={isBusy}
        onPress={() => toggle.toggleTaskStatus(task)}
      />
      <AppButton
        title="Редактировать"
        icon="create-outline"
        variant="secondary"
        disabled={isBusy}
        onPress={() => router.push(routes.editTask(task.id))}
      />
      <AppButton
        title={deletion.isPending ? 'Удаление…' : 'Удалить'}
        icon="trash-outline"
        variant="danger"
        loading={deletion.isPending}
        disabled={isBusy}
        onPress={handleDelete}
      />
    </Screen>
  );
}
