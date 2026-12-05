import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { formatDateKey } from '../../utils/date';
import { DeadlineTask, describeDeadline } from '../../utils/deadlines';
import AppText from '../ui/AppText';
import PriorityBadge from './PriorityBadge';

interface DeadlineRowProps {
  task: DeadlineTask;
  days: number;
  onOpen: (id: string) => void;
}

export default function DeadlineRow({ task, days, onOpen }: DeadlineRowProps) {
  const { colors } = useTheme();
  const accent = days < 0 ? colors.danger : days === 0 ? colors.warning : colors.primary;

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Открыть задачу ${task.title}, срок ${describeDeadline(days)}`}
    >
      <View style={[styles.stripe, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <AppText variant="label" numberOfLines={2}>
          {task.title}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {task.subject} · {formatDateKey(task.dueDate)}
        </AppText>
        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          <AppText variant="caption" style={[styles.deadline, { color: accent }]}>
            {describeDeadline(days)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  stripe: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: spacing.md - 4,
    gap: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  deadline: {
    fontWeight: '600',
  },
});
