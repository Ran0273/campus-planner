// Статистика по всем задачам (не только по отфильтрованным — как требовала ЛР 1).
//
// Компонент только показывает числа. Считает их чистая функция countTasks
// на экране списка.
//
// ЛР 4: под числами — блок «Прогресс». Доля выполненных считается чистой функцией
// getCompletionRatio, а полосу анимирует универсальный ProgressBar.

import { StyleSheet, View } from 'react-native';

import { spacing } from '../../theme/spacing';
import { TaskCounts } from '../../types/task';
import { getCompletionRatio } from '../../utils/task';
import AppText from '../ui/AppText';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';

export default function TaskStats({ counts }: { counts: TaskCounts }) {
  // completedCount / totalCount, 0 при пустом списке, всегда в диапазоне 0..1.
  const ratio = getCompletionRatio(counts);
  const items = [
    { label: 'Всего', value: counts.total },
    { label: 'Активные', value: counts.active },
    { label: 'Выполнено', value: counts.completed },
  ];

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {items.map((item) => (
          <View key={item.label} style={styles.item}>
            <AppText variant="heading">{item.value}</AppText>
            <AppText variant="caption" tone="secondary">
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.progress}>
        <View style={styles.progressLabel}>
          <AppText variant="label">Прогресс</AppText>
          <AppText variant="label" tone="secondary">
            {Math.round(ratio * 100)}%
          </AppText>
        </View>
        <ProgressBar progress={ratio} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md - 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    flex: 1, // три колонки равной ширины
    alignItems: 'center',
  },
  progress: {
    gap: spacing.xs + 2,
  },
  progressLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between', // «Прогресс» слева, проценты справа
  },
});
