// Экран редактирования задачи — маршрут /task/edit/[id].
//
// Та же форма, что и при создании (TaskForm), но с начальными значениями
// задачи и другим обработчиком сохранения. Так форма не дублируется.

import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import TaskForm from '../../../src/components/TaskForm';
import TaskNotFound from '../../../src/components/TaskNotFound';
import { useTasksContext } from '../../../src/context/TasksContext';
import { TaskFormValues } from '../../../src/types/task';

export default function EditTaskScreen() {
  // Так же, как на экране деталей: из маршрута только id, задачу ищем в контексте.
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, updateTask } = useTasksContext();

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return <TaskNotFound />;
  }

  function handleSubmit(values: TaskFormValues) {
    if (!task) return;
    updateTask(task.id, values);
    router.back(); // назад на экран деталей — он уже покажет новые данные
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TaskForm
        // Начальные значения — текущие поля задачи. id и статус форме не нужны.
        initialValues={{ title: task.title, subject: task.subject, priority: task.priority }}
        submitLabel="Сохранить"
        onSubmit={handleSubmit}
        // onValuesChange не передаём: черновик нужен только при создании.
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
