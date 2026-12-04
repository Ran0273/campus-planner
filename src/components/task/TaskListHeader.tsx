import { StyleSheet, View } from 'react-native';

import { SORT_OPTIONS, STATUS_FILTER_OPTIONS } from '../../constants/task';
import { spacing } from '../../theme/spacing';
import { TaskCounts, TaskSortMode, TaskStatusFilter } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import ChipGroup from '../ui/ChipGroup';
import TaskStats from './TaskStats';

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
