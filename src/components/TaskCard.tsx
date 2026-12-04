import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Task, TaskPriority } from '../types/task';

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#2E9D5B',
  medium: '#D98E04',
  high: '#D64545',
};

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  const priorityColor = PRIORITY_COLORS[task.priority];

  return (
    <View style={[styles.card, task.isCompleted && styles.cardCompleted]}>
      <Pressable
        onPress={() => onToggle(task.id)}
        style={[styles.checkbox, task.isCompleted && styles.checkboxChecked]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel="Изменить статус задачи"
        hitSlop={8}
      >
        {task.isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </Pressable>

      <View style={styles.content}>
        <Text style={[styles.title, task.isCompleted && styles.titleCompleted]} numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={styles.subject} numberOfLines={1}>
          {task.subject}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { borderColor: priorityColor }]}>
            <Text style={[styles.badgeText, { color: priorityColor }]}>
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>
          <Text style={styles.status}>{task.isCompleted ? 'Выполнена' : 'Активна'}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel="Удалить задачу"
        hitSlop={8}
      >
        <Text style={styles.deleteText}>Удалить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E3E6EC',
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
    borderColor: '#4F6BED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4F6BED',
  },
  checkmark: {
    color: '#FFFFFF',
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
    color: '#1B1F29',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  subject: {
    fontSize: 14,
    color: '#5B6372',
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
    color: '#5B6372',
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  deleteText: {
    color: '#D64545',
    fontSize: 14,
    fontWeight: '600',
  },
});
