// Карточка задачи в списке.
//
// Что изменилось с ЛР 2:
// - файл переехал в components/task/ — компоненты предметной области отдельно от UI-кита;
// - task.isCompleted → task.status === 'completed' (новая модель);
// - показывается срок и подсветка просрочки (isOverdue из utils);
// - бейдж приоритета — отдельный компонент PriorityBadge;
// - текст — AppText, отступы — токены spacing, галочка и «удалить» — иконки.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { formatDateKey } from '../../utils/date';
import { isOverdue } from '../../utils/task';
import AppText from '../ui/AppText';
import PriorityBadge from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  // Карточка сама ничего не меняет: она только сообщает родителю, что нажали.
  onPress: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onPress, onToggle, onDelete }: TaskCardProps) {
  const { colors } = useTheme();
  const isCompleted = task.status === 'completed';
  // Логика «просрочена ли» — в чистой функции, карточка только спрашивает.
  const overdue = isOverdue(task);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isCompleted ? colors.cardMuted : colors.card, borderColor: colors.border },
        isCompleted && styles.cardCompleted,
      ]}
    >
      <Pressable
        onPress={() => onToggle(task.id)}
        style={[
          styles.checkbox,
          { borderColor: colors.primary },
          isCompleted && { backgroundColor: colors.primary },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isCompleted }}
        accessibilityLabel="Изменить статус задачи"
        hitSlop={8}
      >
        {isCompleted && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
      </Pressable>

      <Pressable
        onPress={() => onPress(task.id)}
        style={styles.content}
        accessibilityRole="button"
        accessibilityLabel={`Открыть задачу ${task.title}`}
      >
        <AppText
          variant="body"
          style={[styles.title, isCompleted && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </AppText>
        <AppText variant="label" tone="secondary" style={styles.subject} numberOfLines={1}>
          {task.subject}
        </AppText>
        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          {/* Срок показываем, только если он указан. Просроченный — красным. */}
          {task.dueDate && (
            <AppText variant="caption" tone={overdue ? 'danger' : 'secondary'}>
              {overdue ? 'Просрочено: ' : 'до '}
              {formatDateKey(task.dueDate)}
            </AppText>
          )}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={styles.iconButton}
        accessibilityRole="button"
        accessibilityLabel="Удалить задачу"
        hitSlop={8}
      >
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 4,
    gap: spacing.md - 4,
  },
  cardCompleted: {
    opacity: 0.65,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '600',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  subject: {
    fontWeight: '400',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  iconButton: {
    padding: spacing.xs,
  },
});
