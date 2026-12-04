import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from './src/components/TaskCard';
import TaskForm, { TaskFormValues } from './src/components/TaskForm';
import { Task, TaskFilter } from './src/types/task';

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Подготовить отчёт по ЛР 1', subject: 'Лабораторный практикум', priority: 'high', isCompleted: false },
  { id: '2', title: 'Прочитать главу про индексы', subject: 'Распределённые базы данных', priority: 'medium', isCompleted: true },
  { id: '3', title: 'Решить задачи по сетям Петри', subject: 'Теория вычислительных процессов', priority: 'low', isCompleted: false },
  { id: '4', title: 'Собрать требования к ВКР', subject: 'Дипломное проектирование', priority: 'high', isCompleted: false },
  { id: '5', title: 'Повторить модель OSI', subject: 'Сетевые технологии', priority: 'medium', isCompleted: true },
];

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>('all');

  const completedCount = tasks.filter((task) => task.isCompleted).length;

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  function handleAddTask(values: TaskFormValues) {
    const newTask: Task = {
      id: String(Date.now()),
      ...values,
      isCompleted: false,
    };
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  }

  function handleToggleTask(id: string) {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === id ? { ...task, isCompleted: !task.isCompleted } : task)),
    );
  }

  function handleDeleteTask(id: string) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  const emptyText =
    tasks.length === 0 ? 'Список пока пуст' : 'Нет задач, подходящих под фильтр';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <FlatList
          data={visibleTasks}
          keyExtractor={(task) => task.id}
          renderItem={({ item }) => (
            <TaskCard task={item} onToggle={handleToggleTask} onDelete={handleDeleteTask} />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <Text style={styles.appTitle}>Campus Planner</Text>
              <Text style={styles.stats}>
                Всего задач: {tasks.length} · Выполнено: {completedCount}
              </Text>

              <Pressable
                onPress={() => setIsFormVisible((visible) => !visible)}
                style={styles.addButton}
                accessibilityRole="button"
              >
                <Text style={styles.addButtonText}>
                  {isFormVisible ? 'Скрыть форму' : '+ Добавить задачу'}
                </Text>
              </Pressable>

              {isFormVisible && <TaskForm onSubmit={handleAddTask} />}

              <View style={styles.filterRow}>
                {FILTERS.map((option) => {
                  const isActive = option.value === filter;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setFilter(option.value)}
                      style={[styles.filterChip, isActive && styles.filterChipActive]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                    >
                      <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={<Text style={styles.emptyText}>{emptyText}</Text>}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F4F8',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1B1F29',
  },
  stats: {
    fontSize: 15,
    color: '#5B6372',
    marginTop: 4,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#4F6BED',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: '#FFFFFF',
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
    borderColor: '#D3D8E0',
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    backgroundColor: '#1B1F29',
    borderColor: '#1B1F29',
  },
  filterText: {
    fontSize: 14,
    color: '#1B1F29',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#5B6372',
    fontSize: 15,
    marginTop: 32,
  },
});
