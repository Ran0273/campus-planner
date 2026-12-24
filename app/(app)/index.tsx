import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

import { getErrorMessage } from '../../src/api/client';
import DeadlineSummary from '../../src/components/task/DeadlineSummary';
import SwipeableTaskCard from '../../src/components/task/SwipeableTaskCard';
import TaskCard from '../../src/components/task/TaskCard';
import TaskListHeader from '../../src/components/task/TaskListHeader';
import UndoBar from '../../src/components/task/UndoBar';
import EmptyState from '../../src/components/ui/EmptyState';
import ErrorBanner from '../../src/components/ui/ErrorBanner';
import LoadingState from '../../src/components/ui/LoadingState';
import Screen from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useToggleTaskStatus } from '../../src/features/tasks/useTaskMutations';
import { useTasksQuery } from '../../src/features/tasks/useTasksQuery';
import { useTasksUi } from '../../src/hooks/useTasksUi';
import { UNDO_TIMEOUT_MS, useUndoableDelete } from '../../src/hooks/useUndoableDelete';
import { routes } from '../../src/navigation/routes';
import { spacing } from '../../src/theme/spacing';
import { Task } from '../../src/types/task';
import { countTasks, selectVisibleTasks } from '../../src/utils/task';

export default function TaskListScreen() {
  const { colors } = useTheme();
  const ui = useTasksUi();

  const statusParam = ui.statusFilter === 'all' ? undefined : ui.statusFilter;
  const tasksQuery = useTasksQuery({ status: statusParam });
  const allTasksQuery = useTasksQuery({});

  const toggle = useToggleTaskStatus();
  const undoable = useUndoableDelete();
  const [isManualRefresh, setIsManualRefresh] = useState(false);

  const tasks = tasksQuery.data ?? [];
  const counts = countTasks(allTasksQuery.data ?? []);
  const visibleTasks = selectVisibleTasks(tasks, {
    status: ui.statusFilter,
    query: ui.searchQuery,
    sort: ui.sortMode,
  });

  function findTask(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
  }
  function handleToggle(id: string) {
    const task = findTask(id);
    if (task) toggle.toggleTaskStatus(task);
  }
  function handleDelete(id: string) {
    const task = findTask(id);
    if (task) void undoable.requestDelete(task);
  }

  async function handleRefresh() {
    setIsManualRefresh(true);
    await Promise.all([tasksQuery.refetch(), allTasksQuery.refetch()]);
    setIsManualRefresh(false);
  }

  function resetFilters() {
    ui.setStatusFilter('all');
    ui.setSearchQuery('');
  }

  function renderEmpty() {
    if (tasksQuery.isPending) return <LoadingState text="Загружаем задачи…" />;
    if (tasksQuery.isError) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Не удалось загрузить задачи"
          description={getErrorMessage(tasksQuery.error)}
          actionLabel="Повторить"
          onAction={() => void tasksQuery.refetch()}
        />
      );
    }
    if (counts.total === 0 && !statusParam) {
      return (
        <EmptyState
          icon="file-tray-outline"
          title="Список пока пуст"
          description="Добавьте первую учебную задачу."
          actionLabel="Создать задачу"
          onAction={() => router.push(routes.newTask)}
        />
      );
    }
    return (
      <EmptyState
        icon="search-outline"
        title="Ничего не найдено"
        description="Измените запрос или фильтр."
        actionLabel="Сбросить фильтры"
        onAction={resetFilters}
      />
    );
  }

  const backgroundError = tasksQuery.isError && tasksQuery.data ? getErrorMessage(tasksQuery.error) : null;

  const toggleError = toggle.error ? `Не удалось изменить статус: ${getErrorMessage(toggle.error)}` : null;

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Pressable
                onPress={() => router.push(routes.deadlines)}
                hitSlop={8}
                style={styles.headerButton}
                accessibilityRole="button"
                accessibilityLabel="Дедлайны"
              >
                <Ionicons name="calendar-outline" size={22} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => router.push(routes.settings)}
                hitSlop={8}
                style={styles.headerButton}
                accessibilityRole="button"
                accessibilityLabel="Настройки"
              >
                <Ionicons name="settings-outline" size={22} color={colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />
      {(toggleError || undoable.error) && (
        <View style={styles.actionErrors}>
          {toggleError && <ErrorBanner message={toggleError} onDismiss={toggle.reset} />}
          {undoable.error && <ErrorBanner message={undoable.error} onDismiss={undoable.clearError} />}
        </View>
      )}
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
            <SwipeableTaskCard task={item} onSwipeRight={handleToggle} onSwipeLeft={handleDelete}>
              <TaskCard
                task={item}
                onOpen={(id) => router.push(routes.taskDetails(id))}
                onEdit={(id) => router.push(routes.editTask(id))}
                onToggle={handleToggle}
                onDelete={handleDelete}
                isHighlighted={item.id === ui.lastCreatedId}
                onHighlightEnd={ui.clearLastCreatedId}
              />
            </SwipeableTaskCard>
          </Animated.View>
        )}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isManualRefresh}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <DeadlineSummary
              tasks={allTasksQuery.data ?? []}
              onPress={() => router.push(routes.deadlines)}
            />
            <TaskListHeader
              counts={counts}
              searchQuery={ui.searchQuery}
              onSearchChange={ui.setSearchQuery}
              statusFilter={ui.statusFilter}
              onStatusFilterChange={ui.setStatusFilter}
              sortMode={ui.sortMode}
              onSortModeChange={ui.setSortMode}
              onAddPress={() => router.push(routes.newTask)}
            />
            {backgroundError && (
              <ErrorBanner message={backgroundError} onRetry={() => void tasksQuery.refetch()} />
            )}
          </View>
        }
        ListEmptyComponent={renderEmpty()}
      />
      {undoable.deletedTask && (
        <UndoBar
          key={undoable.deletedTask.id}
          title={undoable.deletedTask.title}
          durationMs={UNDO_TIMEOUT_MS}
          onUndo={undoable.undo}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    paddingHorizontal: spacing.sm,
  },
  actionErrors: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 3,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  item: {
    marginBottom: spacing.sm + 2,
  },
});
