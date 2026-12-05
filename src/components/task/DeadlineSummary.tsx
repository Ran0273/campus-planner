// Плашка «срочных» задач над списком (собственная функция ЛР 8).
//
// Показывает, сколько активных задач просрочено, на сегодня и на завтра, и ведёт
// на экран «Дедлайны». Если срочных задач нет, плашки нет совсем (возвращаем null) —
// пустое состояние у функции есть на самом экране дедлайнов.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { countByDeadlineGroup } from '../../utils/deadlines';
import AppText from '../ui/AppText';

interface DeadlineSummaryProps {
  tasks: Task[]; // все задачи пользователя (без фильтра)
  onPress: () => void;
}

export default function DeadlineSummary({ tasks, onPress }: DeadlineSummaryProps) {
  const { colors } = useTheme();
  const counts = countByDeadlineGroup(tasks);

  // Части текста только с ненулевыми числами: «Просрочено: 1 · Сегодня: 2».
  const parts = [
    counts.overdue > 0 && `Просрочено: ${counts.overdue}`,
    counts.today > 0 && `Сегодня: ${counts.today}`,
    counts.tomorrow > 0 && `Завтра: ${counts.tomorrow}`,
  ].filter(Boolean); // filter(Boolean) выбрасывает false — части с нулём
  if (parts.length === 0) return null;

  // Есть просроченные — плашка красная, иначе жёлтая (предупреждение).
  const accent = counts.overdue > 0 ? colors.danger : colors.warning;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        // `${цвет}1A` — тот же цвет с прозрачностью 10% (как у ErrorBanner).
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
