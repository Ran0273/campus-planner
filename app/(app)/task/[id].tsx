import { router, useLocalSearchParams } from 'expo-router';

import TaskDetailsCard from '../../../src/components/task/TaskDetailsCard';
import TaskNotFound from '../../../src/components/task/TaskNotFound';
import AppButton from '../../../src/components/ui/AppButton';
import Screen from '../../../src/components/ui/Screen';
import { useTasks } from '../../../src/hooks/useTasks';
import { routes } from '../../../src/navigation/routes';
import { confirmAction } from '../../../src/services/dialogs';
import { TaskRouteParams } from '../../../src/types/navigation';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const { getTaskById, toggleTaskStatus, removeTask } = useTasks();
  const task = getTaskById(id);

  if (!task) {
    return (
      <Screen>
        <TaskNotFound />
      </Screen>
    );
  }

  const taskId = task.id;
  const taskTitle = task.title;

  async function handleDelete() {
    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${taskTitle}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return;
    removeTask(taskId);
    router.back();
  }

  return (
    <Screen scroll>
      <TaskDetailsCard task={task} />
      <AppButton
        title={task.status === 'completed' ? 'Вернуть в активные' : 'Отметить выполненной'}
        icon={task.status === 'completed' ? 'refresh' : 'checkmark'}
        onPress={() => toggleTaskStatus(taskId)}
      />
      <AppButton
        title="Редактировать"
        icon="create-outline"
        variant="secondary"
        onPress={() => router.push(routes.editTask(taskId))}
      />
      <AppButton title="Удалить" icon="trash-outline" variant="danger" onPress={handleDelete} />
    </Screen>
  );
}
