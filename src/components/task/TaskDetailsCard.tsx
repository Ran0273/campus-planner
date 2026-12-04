// Все данные задачи для экрана деталей.
//
// В ЛР 2 эта разметка (карточка + компонент Row) была внутри app/task/[id].tsx.
// Теперь экран деталей содержит только кнопки и навигацию, а показ данных — здесь.

import { StyleSheet, View } from 'react-native';

import { STATUS_LABELS } from '../../constants/task';
import { spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { formatDateKey, formatDateTime } from '../../utils/date';
import { isOverdue } from '../../utils/task';
import AppText from '../ui/AppText';
import Card from '../ui/Card';
import PriorityBadge from './PriorityBadge';

export default function TaskDetailsCard({ task }: { task: Task }) {
  const overdue = isOverdue(task);

  return (
    <Card style={styles.card}>
      <AppText variant="heading">{task.title}</AppText>
      <InfoRow label="Предмет" value={task.subject} />
      <View style={styles.row}>
        <AppText tone="secondary">Приоритет</AppText>
        <PriorityBadge priority={task.priority} />
      </View>
      <InfoRow label="Статус" value={STATUS_LABELS[task.status]} />
      <InfoRow
        label="Срок"
        value={task.dueDate ? formatDateKey(task.dueDate) : 'не указан'}
        danger={overdue}
      />
      {overdue && (
        <AppText variant="caption" tone="danger">
          Срок прошёл, а задача ещё не выполнена
        </AppText>
      )}
      <InfoRow label="Создана" value={formatDateTime(task.createdAt)} />
      {/* ЛР 7: время последнего изменения ставит сервер. */}
      <InfoRow label="Изменена" value={formatDateTime(task.updatedAt)} />
    </Card>
  );
}

// Строка «подпись — значение» (бывший Row из ЛР 2). danger — значение красным.
function InfoRow({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.row}>
      <AppText tone="secondary">{label}</AppText>
      <AppText tone={danger ? 'danger' : 'default'} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md - 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md - 4,
  },
  value: {
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
});
