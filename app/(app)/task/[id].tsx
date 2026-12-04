// Экран деталей задачи — маршрут /task/[id].
//
// Что изменилось с ЛР 2:
// - тип параметров — TaskRouteParams из types/navigation.ts;
// - вся разметка данных — в TaskDetailsCard; здесь только кнопки и навигация;
// - кнопки — AppButton с вариантами primary / secondary / danger.
//
// ЛР 5: удаление и здесь только после подтверждения (тот же confirmAction, что и
// при свайпе влево в списке).
//
// ЛР 7: задача загружается отдельным запросом GET /tasks/:id через useTaskQuery
// (свой ключ кэша ['tasks', userId, id]). У экрана четыре состояния: загрузка,
// «задача не найдена» (404), ошибка с повтором и сами данные. Смена статуса и
// удаление — мутации; пока идёт запрос, кнопки заблокированы и подписаны
// «Сохранение…» / «Удаление…».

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
  // Из маршрута приходит только id. Саму задачу загружаем с сервера.
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const taskQuery = useTaskQuery(id);
  const toggle = useToggleTaskStatus();
  const deletion = useDeleteTaskMutation();

  // 1. Ответа ещё нет — загрузка.
  if (taskQuery.isPending) {
    return (
      <Screen>
        <LoadingState text="Загружаем задачу…" />
      </Screen>
    );
  }

  if (taskQuery.isError) {
    // 2. 404 — записи нет (удалена или чужая): тот же экран «не найдена», что в ЛР 2–6.
    if (taskQuery.error instanceof ApiError && taskQuery.error.status === 404) {
      return (
        <Screen>
          <TaskNotFound />
        </Screen>
      );
    }
    // 3. Остальные ошибки (сеть, 500) — текст и «Повторить».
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

  // 4. Данные есть. После проверок выше TypeScript знает, что data — Task, а не undefined.
  const task = taskQuery.data;
  // Пока идёт любая мутация, все кнопки заблокированы: нельзя удалить задачу,
  // статус которой ещё сохраняется.
  const isBusy = toggle.isPending || deletion.isPending;
  // ?? — взять первую ошибку, которая не null.
  const mutationError = toggle.error ?? deletion.error;

  // async: ждём ответа в диалоге. «Отмена» — остаёмся на экране.
  async function handleDelete() {
    const confirmed = await confirmAction({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена.`,
      confirmText: 'Удалить',
      destructive: true,
    });
    if (!confirmed) return;
    // Назад — только когда сервер подтвердил удаление.
    deletion.mutate(task.id, { onSuccess: () => router.back() });
  }

  return (
    <Screen scroll>
      <TaskDetailsCard task={task} />
      {mutationError && <ErrorBanner message={getErrorMessage(mutationError)} />}
      <AppButton
        // Вложенный тернарный оператор: «Сохранение…» во время запроса, иначе по статусу.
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
