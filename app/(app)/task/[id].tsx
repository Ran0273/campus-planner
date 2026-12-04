// Экран деталей задачи — маршрут /task/[id].
//
// Что изменилось с ЛР 2:
// - тип параметров — TaskRouteParams из types/navigation.ts;
// - задача ищется через getTaskById из useTasks(), а не tasks.find на экране;
// - вся разметка данных — в TaskDetailsCard; здесь только кнопки и навигация;
// - кнопки — AppButton с вариантами primary / secondary / danger.
// Экран сократился со 125 строк до ~50.
//
// ЛР 5: удаление и здесь только после подтверждения (тот же confirmAction, что и
// при свайпе влево в списке).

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
  // Из маршрута приходит только id. Сам объект берём через useTasks().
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

  // Сохраняем id в константу: внутри вложенных функций TypeScript уже не помнит,
  // что task проверен на undefined. В ЛР 2 для этого была повторная проверка
  // if (!task) return; внутри handleDelete.
  const taskId = task.id;
  const taskTitle = task.title;

  // async: ждём ответа в диалоге. «Отмена» — остаёмся на экране.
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
