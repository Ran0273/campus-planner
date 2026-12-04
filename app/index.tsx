import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import TaskCard from '../src/components/TaskCard';
import { useTasksContext } from '../src/context/TasksContext';
import { useTheme } from '../src/context/ThemeContext';
import { TaskFilter } from '../src/types/task';

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

export default function TaskListScreen() {
  const { tasks, toggleTask, deleteTask } = useTasksContext();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<TaskFilter>('all');

  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  function openTask(id: string) {
    router.push({ pathname: '/task/[id]', params: { id } });
  }

  const emptyText = tasks.length === 0 ? 'Список пока пуст' : 'Нет задач, подходящих под фильтр';

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/settings')} hitSlop={8} accessibilityRole="button">
              <Text style={[styles.headerLink, { color: colors.primary }]}>Настройки</Text>
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={openTask} onToggle={toggleTask} onDelete={deleteTask} />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={[styles.stats, { color: colors.textSecondary }]}>
              Всего задач: {tasks.length} · Выполнено: {completedCount}
            </Text>

            <Pressable
              onPress={() => router.push('/task/new')}
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
            >
              <Text style={[styles.addButtonText, { color: colors.onPrimary }]}>+ Новая задача</Text>
            </Pressable>

            <View style={styles.filterRow}>
              {FILTERS.map((option) => {
                const isActive = option.value === filter;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setFilter(option.value)}
                    style={[
                      styles.filterChip,
                      { borderColor: colors.border, backgroundColor: colors.card },
                      isActive && { backgroundColor: colors.text, borderColor: colors.text },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        { color: isActive ? colors.background : colors.text },
                        isActive && styles.filterTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{emptyText}</Text>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerLink: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  stats: {
    fontSize: 15,
    marginBottom: 12,
  },
  addButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
  },
  filterTextActive: {
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 15,
    marginTop: 32,
  },
});
