import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

import SwipeableTaskCard from '../../src/components/task/SwipeableTaskCard';
import TaskCard from '../../src/components/task/TaskCard';
import TaskListHeader from '../../src/components/task/TaskListHeader';
import UndoBar from '../../src/components/task/UndoBar';
import EmptyState from '../../src/components/ui/EmptyState';
import Screen from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useTasks } from '../../src/hooks/useTasks';
import { UNDO_TIMEOUT_MS, useUndoableDelete } from '../../src/hooks/useUndoableDelete';
import { routes } from '../../src/navigation/routes';
import { spacing } from '../../src/theme/spacing';
import { TaskSortMode, TaskStatusFilter } from '../../src/types/task';
import { countTasks, selectVisibleTasks } from '../../src/utils/task';

export default function TaskListScreen() {
  const { tasks, toggleTaskStatus, lastCreatedId, clearLastCreatedId } = useTasks();
  const { requestDelete, deletedTask, undo } = useUndoableDelete();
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
      <Animated.FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        itemLayoutAnimation={LinearTransition.duration(250)}
        renderItem={({ item }) => (
          <Animated.View
            entering={FadeInDown.duration(300)}
            exiting={FadeOutLeft.duration(250)}
            style={styles.item}
          >
            <SwipeableTaskCard task={item} onSwipeRight={toggleTaskStatus} onSwipeLeft={requestDelete}>
              <TaskCard
                task={item}
                onOpen={(id) => router.push(routes.taskDetails(id))}
                onEdit={(id) => router.push(routes.editTask(id))}
                onToggle={toggleTaskStatus}
                onDelete={requestDelete}
                isHighlighted={item.id === lastCreatedId}
                onHighlightEnd={clearLastCreatedId}
              />
            </SwipeableTaskCard>
          </Animated.View>
        )}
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
      {deletedTask && (
        <UndoBar
          key={deletedTask.id}
          title={deletedTask.title}
          durationMs={UNDO_TIMEOUT_MS}
          onUndo={undo}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: spacing.sm,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  item: {
    marginBottom: spacing.sm + 2,
  },
});
