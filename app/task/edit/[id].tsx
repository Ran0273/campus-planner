import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import TaskForm from '../../../src/components/TaskForm';
import TaskNotFound from '../../../src/components/TaskNotFound';
import { useTasksContext } from '../../../src/context/TasksContext';
import { TaskFormValues } from '../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, updateTask } = useTasksContext();

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return <TaskNotFound />;
  }

  function handleSubmit(values: TaskFormValues) {
    if (!task) return;
    updateTask(task.id, values);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TaskForm
        initialValues={{ title: task.title, subject: task.subject, priority: task.priority }}
        submitLabel="Сохранить"
        onSubmit={handleSubmit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
