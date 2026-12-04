import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { STATUS_LABELS } from '../../constants/task';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { formatDateKey, formatDateTime } from '../../utils/date';
import { isOverdue } from '../../utils/task';
import AppButton from '../ui/AppButton';
import AppText from '../ui/AppText';
import ExpandableSection from '../ui/ExpandableSection';
import PriorityBadge from './PriorityBadge';

const STATUS_SPRING = { mass: 1, damping: 15, stiffness: 200 };

interface TaskCardProps {
  task: Task;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  isHighlighted?: boolean;
  onHighlightEnd?: () => void;
}

export default function TaskCard({
  task,
  onOpen,
  onEdit,
  onToggle,
  onDelete,
  isHighlighted = false,
  onHighlightEnd,
}: TaskCardProps) {
  const { colors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const isCompleted = task.status === 'completed';
  const overdue = isOverdue(task);

  const statusProgress = useSharedValue(isCompleted ? 1 : 0);

  useEffect(() => {
    statusProgress.value = withSpring(isCompleted ? 1 : 0, STATUS_SPRING);
  }, [isCompleted, statusProgress]);

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(statusProgress.value, [0, 1], [colors.card, colors.cardMuted]),
    opacity: interpolate(statusProgress.value, [0, 1], [1, 0.7], Extrapolation.CLAMP),
  }));
  const checkboxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      statusProgress.value,
      [0, 1],
      [`${colors.primary}00`, colors.primary],
    ),
  }));
  const checkmarkStyle = useAnimatedStyle(() => ({
    opacity: statusProgress.value,
    transform: [{ scale: statusProgress.value }],
  }));

  const chevronRotation = useSharedValue(0);
  useEffect(() => {
    chevronRotation.value = withTiming(isExpanded ? 180 : 0, { duration: 250 });
  }, [isExpanded, chevronRotation]);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const highlight = useSharedValue(0);
  useEffect(() => {
    if (!isHighlighted) return;
    highlight.value = withDelay(
      350,
      withSequence(withTiming(1, { duration: 250 }), withTiming(0, { duration: 900 })),
    );
    const timer = setTimeout(() => onHighlightEnd?.(), 1600);
    return () => clearTimeout(timer);
  }, [isHighlighted, onHighlightEnd, highlight]);
  const highlightStyle = useAnimatedStyle(() => ({ opacity: highlight.value }));

  return (
    <Animated.View style={[styles.card, { borderColor: colors.border }, cardStyle]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.highlight,
          { borderColor: colors.primary, backgroundColor: `${colors.primary}1F` },
          highlightStyle,
        ]}
      />

      <View style={styles.row}>
        <Pressable
          onPress={() => onToggle(task.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isCompleted }}
          accessibilityLabel="Изменить статус задачи"
          hitSlop={8}
        >
          <Animated.View style={[styles.checkbox, { borderColor: colors.primary }, checkboxStyle]}>
            <Animated.View style={checkmarkStyle}>
              <Ionicons name="checkmark" size={16} color={colors.onPrimary} />
            </Animated.View>
          </Animated.View>
        </Pressable>

        <Pressable
          onPress={() => onOpen(task.id)}
          style={styles.content}
          accessibilityRole="button"
          accessibilityLabel={`Открыть задачу ${task.title}`}
        >
          <AppText style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={2}>
            {task.title}
          </AppText>
          <View style={styles.metaRow}>
            <PriorityBadge priority={task.priority} />
            <AppText variant="caption" tone="secondary">
              {STATUS_LABELS[task.status]}
            </AppText>
            {overdue && (
              <AppText variant="caption" tone="danger" style={styles.overdue}>
                Просрочено
              </AppText>
            )}
          </View>
        </Pressable>
      </View>

      <Pressable
        onPress={() => setIsExpanded((value) => !value)}
        style={styles.moreButton}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        hitSlop={6}
      >
        <AppText variant="caption" tone="primary" style={styles.moreText}>
          {isExpanded ? 'Свернуть' : 'Подробнее'}
        </AppText>
        <Animated.View style={chevronStyle}>
          <Ionicons name="chevron-down" size={14} color={colors.primary} />
        </Animated.View>
      </Pressable>

      <ExpandableSection expanded={isExpanded}>
        <View style={[styles.details, { borderTopColor: colors.border }]}>
          <DetailLine label="Предмет" value={task.subject} />
          <DetailLine
            label="Срок"
            value={task.dueDate ? formatDateKey(task.dueDate) : 'не указан'}
            danger={overdue}
          />
          <DetailLine label="Создана" value={formatDateTime(task.createdAt)} />
          <View style={styles.actions}>
            <AppButton title="Открыть" size="sm" onPress={() => onOpen(task.id)} />
            <AppButton title="Изменить" size="sm" variant="secondary" onPress={() => onEdit(task.id)} />
            <AppButton title="Удалить" size="sm" variant="danger" onPress={() => onDelete(task.id)} />
          </View>
        </View>
      </ExpandableSection>
    </Animated.View>
  );
}

function DetailLine({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.detailLine}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="caption" tone={danger ? 'danger' : 'default'} style={styles.detailValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 4,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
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
    gap: spacing.xs,
  },
  title: {
    fontWeight: '600',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  overdue: {
    fontWeight: '600',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginLeft: 26 + spacing.md - 4,
  },
  moreText: {
    fontWeight: '600',
  },
  details: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    gap: spacing.xs + 2,
  },
  detailLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md - 4,
  },
  detailValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
