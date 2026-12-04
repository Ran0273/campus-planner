// Шапка списка: статистика, кнопка создания, поиск, фильтр и сортировка.
//
// В ЛР 2 вся эта разметка была внутри ListHeaderComponent на экране списка.
// Требование 6 ЛР 3: экран не должен одновременно содержать много разметки и
// логики. Теперь экран хранит состояние, а этот компонент только показывает
// значения и сообщает об изменениях (данные вниз, события вверх — как в ЛР 1).

import { StyleSheet, View } from 'react-native';

import { SORT_OPTIONS, STATUS_FILTER_OPTIONS } from '../../constants/task';
import { spacing } from '../../theme/spacing';
import { TaskCounts, TaskSortMode, TaskStatusFilter } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import ChipGroup from '../ui/ChipGroup';
import TaskStats from './TaskStats';

// Для каждого значения — пара: само значение и функция его изменения.
interface TaskListHeaderProps {
  counts: TaskCounts;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: TaskStatusFilter;
  onStatusFilterChange: (filter: TaskStatusFilter) => void;
  sortMode: TaskSortMode;
  onSortModeChange: (mode: TaskSortMode) => void;
  onAddPress: () => void;
}

export default function TaskListHeader({
  counts,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortMode,
  onSortModeChange,
  onAddPress,
}: TaskListHeaderProps) {
  return (
    <View style={styles.container}>
      <TaskStats counts={counts} />
      <AppButton title="Новая задача" icon="add" onPress={onAddPress} />
      {/* Поиск (доп. задание). AppInput без label — просто поле. */}
      <AppInput
        value={searchQuery}
        onChangeText={onSearchChange}
        placeholder="Поиск по названию или предмету"
        accessibilityLabel="Поиск задач"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      <ChipGroup options={STATUS_FILTER_OPTIONS} value={statusFilter} onChange={onStatusFilterChange} />
      <ChipGroup options={SORT_OPTIONS} value={sortMode} onChange={onSortModeChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md - 4,
    marginBottom: spacing.md - 4,
  },
});
