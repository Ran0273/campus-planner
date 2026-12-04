import { router, useLocalSearchParams } from 'expo-router';

import TaskForm from '../../../../src/components/task/TaskForm';
import TaskNotFound from '../../../../src/components/task/TaskNotFound';
import Screen from '../../../../src/components/ui/Screen';
import { useTasks } from '../../../../src/hooks/useTasks';
import { TaskRouteParams } from '../../../../src/types/navigation';
import { CreateTaskInput } from '../../../../src/types/task';
import { taskToFormValues } from '../../../../src/utils/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const { getTaskById, updateTask } = useTasks();
  const task = getTaskById(id);

  if (!task) {
    return (
      <Screen>
        <TaskNotFound />
      </Screen>
    );
  }

  const taskId = task.id;

  function handleSubmit(input: CreateTaskInput) {
    updateTask(taskId, input);
    router.back();
  }

  return (
    <Screen scroll>
      <TaskForm initialValues={taskToFormValues(task)} submitLabel="Сохранить" onSubmit={handleSubmit} />
    </Screen>
  );
}
