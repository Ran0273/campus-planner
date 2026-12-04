import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { Task, TaskPriority } from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#2E9D5B',
  medium: '#D98E04',
  high: '#D64545',
};

interface TaskCardProps {
  task: Task;
  onPress: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onPress, onToggle, onDelete }: TaskCardProps) {
  const { colors } = useTheme();
  const priorityColor = PRIORITY_COLORS[task.priority];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        task.isCompleted && styles.cardCompleted,
      ]}
    >
      <Pressable
        onPress={() => onToggle(task.id)}
        style={[
          styles.checkbox,
          { borderColor: colors.primary },
          task.isCompleted && { backgroundColor: colors.primary },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel="Изменить статус задачи"
        hitSlop={8}
      >
        {task.isCompleted && <Text style={[styles.checkmark, { color: colors.onPrimary }]}>✓</Text>}
      </Pressable>

      <Pressable
        onPress={() => onPress(task.id)}
        style={styles.content}
        accessibilityRole="button"
        accessibilityLabel={`Открыть задачу ${task.title}`}
      >
        <Text
          style={[styles.title, { color: colors.text }, task.isCompleted && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        <Text style={[styles.subject, { color: colors.textSecondary }]} numberOfLines={1}>
          {task.subject}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { borderColor: priorityColor }]}>
            <Text style={[styles.badgeText, { color: priorityColor }]}>
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>
          <Text style={[styles.status, { color: colors.textSecondary }]}>
            {task.isCompleted ? 'Выполнена' : 'Активна'}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel="Удалить задачу"
        hitSlop={8}
      >
        <Text style={[styles.deleteText, { color: colors.danger }]}>Удалить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 15,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  subject: {
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
