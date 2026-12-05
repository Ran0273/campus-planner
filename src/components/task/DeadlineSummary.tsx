import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { countByDeadlineGroup } from '../../utils/deadlines';
import AppText from '../ui/AppText';

interface DeadlineSummaryProps {
  tasks: Task[];
  onPress: () => void;
}

export default function DeadlineSummary({ tasks, onPress }: DeadlineSummaryProps) {
  const { colors } = useTheme();
  const counts = countByDeadlineGroup(tasks);

  const parts = [
    counts.overdue > 0 && `Просрочено: ${counts.overdue}`,
    counts.today > 0 && `Сегодня: ${counts.today}`,
    counts.tomorrow > 0 && `Завтра: ${counts.tomorrow}`,
  ].filter(Boolean);
  if (parts.length === 0) return null;

  const accent = counts.overdue > 0 ? colors.danger : colors.warning;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        { borderColor: accent, backgroundColor: `${accent}1A`, opacity: pressed ? 0.7 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Срочные задачи: ${parts.join(', ')}. Открыть дедлайны`}
    >
      <Ionicons name="alarm-outline" size={20} color={accent} />
      <View style={styles.text}>
        <AppText variant="label">Скоро дедлайн</AppText>
        <AppText variant="caption" tone="secondary">
          {parts.join(' · ')}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md - 4,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
