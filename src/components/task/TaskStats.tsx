// Статистика по всем задачам (не только по отфильтрованным — как требовала ЛР 1).
//
// Компонент только показывает числа. Считает их чистая функция countTasks
// на экране списка.

import { StyleSheet, View } from 'react-native';

import { spacing } from '../../theme/spacing';
import { TaskCounts } from '../../types/task';
import AppText from '../ui/AppText';
import Card from '../ui/Card';

export default function TaskStats({ counts }: { counts: TaskCounts }) {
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
});
