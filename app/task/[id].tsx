import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PRIORITY_COLORS, PRIORITY_LABELS } from '../../src/components/TaskCard';
import TaskNotFound from '../../src/components/TaskNotFound';
import { useTasksContext } from '../../src/context/TasksContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, toggleTask, deleteTask } = useTasksContext();
  const { colors } = useTheme();

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return <TaskNotFound />;
  }

  function handleDelete() {
    if (!task) return;
    deleteTask(task.id);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

        <Row label="Предмет" value={task.subject} />
        <Row
          label="Приоритет"
          value={PRIORITY_LABELS[task.priority]}
          valueColor={PRIORITY_COLORS[task.priority]}
        />
        <Row label="Статус" value={task.isCompleted ? 'Выполнена' : 'Активна'} />
      </View>

      <Pressable
        onPress={() => toggleTask(task.id)}
        style={[styles.button, { backgroundColor: colors.primary }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
          {task.isCompleted ? 'Вернуть в активные' : 'Отметить выполненной'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
        style={[styles.button, styles.outlined, { borderColor: colors.border }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.text }]}>Редактировать</Text>
      </Pressable>

      <Pressable
        onPress={handleDelete}
        style={[styles.button, styles.outlined, { borderColor: colors.danger }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.danger }]}>Удалить</Text>
      </Pressable>
    </ScrollView>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: valueColor ?? colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    fontSize: 15,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  button: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outlined: {
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
