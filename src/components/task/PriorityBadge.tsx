// Бейдж приоритета: цветная рамка + подпись.
//
// В ЛР 2 этот кусок разметки был в карточке, а на экране деталей приоритет
// рисовался по-своему. Теперь один компонент — в карточке и в деталях.

import { StyleSheet, Text, View } from 'react-native';

import { PRIORITY_LABELS } from '../../constants/task';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { TaskPriority } from '../../types/task';

// Приоритет → имя токена цвета. Сам цвет зависит от темы.
const PRIORITY_COLOR_TOKEN: Record<TaskPriority, keyof ThemeColors> = {
  low: 'priorityLow',
  medium: 'priorityMedium',
  high: 'priorityHigh',
};

export default function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { colors } = useTheme();
  const color = colors[PRIORITY_COLOR_TOKEN[priority]];

  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{PRIORITY_LABELS[priority]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});
