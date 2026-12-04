import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import TaskCard from '../src/components/task/TaskCard';
import TaskListHeader from '../src/components/task/TaskListHeader';
import EmptyState from '../src/components/ui/EmptyState';
import Screen from '../src/components/ui/Screen';
import { useTheme } from '../src/context/ThemeContext';
import { useTasks } from '../src/hooks/useTasks';
import { routes } from '../src/navigation/routes';
import { spacing } from '../src/theme/spacing';
import { TaskSortMode, TaskStatusFilter } from '../src/types/task';
import { countTasks, selectVisibleTasks } from '../src/utils/task';

export default function TaskListScreen() {
  const { tasks, toggleTaskStatus, removeTask } = useTasks();
  const { colors } = useTheme();

  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = countTasks(tasks);
  const visibleTasks = selectVisibleTasks(tasks, {
    status: statusFilter,
    query: searchQuery,
    sort: sortMode,
  });

  function resetFilters() {
    setStatusFilter('all');
    setSearchQuery('');
  }

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => router.push(routes.settings)}
              hitSlop={8}
              style={styles.headerButton}
              accessibilityRole="button"
              accessibilityLabel="Настройки"
            >
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={(id) => router.push(routes.taskDetails(id))}
            onToggle={toggleTaskStatus}
            onDelete={removeTask}
          />
        )}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <TaskListHeader
            counts={counts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortMode={sortMode}
            onSortModeChange={setSortMode}
            onAddPress={() => router.push(routes.newTask)}
          />
        }
        ListEmptyComponent={
          tasks.length === 0 ? (
            <EmptyState
              icon="file-tray-outline"
              title="Список пока пуст"
              description="Добавьте первую учебную задачу."
              actionLabel="Создать задачу"
              onAction={() => router.push(routes.newTask)}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="Ничего не найдено"
              description="Измените запрос или фильтр."
              actionLabel="Сбросить фильтры"
              onAction={resetFilters}
            />
          )
        }
      />
    </Screen>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  separator: {
    height: spacing.sm + 2,
  },
  headerButton: {
    paddingHorizontal: spacing.sm,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
