// Экран списка задач — маршрут «/».
//
// Что изменилось с ЛР 2 (сравни: git diff lab-02m lab-03m -- app/index.tsx):
// - задачи — через хук useTasks(), а не useTasksContext();
// - подсчёт, фильтр, поиск и сортировка — одной строкой через чистые функции
//   из utils/task.ts, а не фильтрами прямо на экране;
// - вся разметка шапки (статистика, кнопка, поиск, фильтры) — в TaskListHeader;
// - пустой список и пустой поиск — EmptyState из UI-кита;
// - адреса — из navigation/routes.ts, а не строками.
// В итоге экран содержит только состояние отображения и связь компонентов
// между собой (требование 6 задания).
//
// ЛР 4 (Reanimated):
// - FlatList → Animated.FlatList: при удалении оставшиеся карточки плавно сдвигаются
//   (itemLayoutAnimation);
// - каждая карточка обёрнута в Animated.View с готовыми переходами entering (появление)
//   и exiting (исчезновение) — пункт 3 задания;
// - карточке передаются onEdit и подсветка новой задачи (доп. задание).
//
// ЛР 5 (жесты):
// - каждая карточка обёрнута в SwipeableTaskCard: свайп вправо — статус, влево — удаление;
// - удаление (свайпом и кнопкой «Удалить» в карточке) идёт через useUndoableDelete:
//   сначала подтверждение, после удаления 5 секунд видна плашка «Отменить».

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
  // Экран не знает, где и как хранятся задачи: он работает через useTasks().
  // removeTask здесь больше не нужен: удаляет хук useUndoableDelete после подтверждения.
  const { tasks, toggleTaskStatus, lastCreatedId, clearLastCreatedId } = useTasks();
  const { requestDelete, deletedTask, undo } = useUndoableDelete();
  const { colors } = useTheme();

  // Настройки отображения — локальное состояние экрана (другим экранам не нужны).
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('newest');
  const [searchQuery, setSearchQuery] = useState(''); // доп. задание: поиск

  // Вся логика выборки — в чистых функциях из utils/task.ts.
  // Статистика по-прежнему по ВСЕМ задачам, видимые — после фильтра, поиска, сортировки.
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
    // padded={false}: отступы задаёт сам список (contentContainerStyle).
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
      {/* Animated.FlatList — тот же FlatList, но умеет анимировать раскладку элементов.
          LinearTransition: когда карточка исчезает, остальные плавно занимают её место. */}
      <Animated.FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        itemLayoutAnimation={LinearTransition.duration(250)}
        renderItem={({ item }) => (
          // entering — анимация при появлении элемента, exiting — при исчезновении.
          // FadeInDown: проявление со сдвигом сверху вниз; FadeOutLeft: уход влево.
          // Задача удаляется из состояния сразу (removeTask), а Reanimated доигрывает
          // анимацию «снимка» карточки. Удаление анимация не задерживает.
          <Animated.View
            entering={FadeInDown.duration(300)}
            exiting={FadeOutLeft.duration(250)}
            style={styles.item}
          >
            {/* Свайп вправо — toggleTaskStatus, влево — requestDelete (с подтверждением).
                Внутри — та же TaskCard из ЛР 4: нажатие по-прежнему открывает детали. */}
            <SwipeableTaskCard task={item} onSwipeRight={toggleTaskStatus} onSwipeLeft={requestDelete}>
              <TaskCard
                task={item}
                onOpen={(id) => router.push(routes.taskDetails(id))} // в маршрут — только id
                onEdit={(id) => router.push(routes.editTask(id))}
                onToggle={toggleTaskStatus}
                onDelete={requestDelete} // кнопка «Удалить» тоже спрашивает подтверждение
                isHighlighted={item.id === lastCreatedId}
                onHighlightEnd={clearLastCreatedId}
              />
            </SwipeableTaskCard>
          </Animated.View>
        )}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        // Вся шапка — один компонент. Экран передаёт ему значения и функции.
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
        // Два разных пустых состояния: задач нет вообще / ничего не нашлось.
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
      {/* Плашка «Отменить» — поверх списка, пока deletedTask не null.
          key={deletedTask.id}: при новом удалении плашка создаётся заново,
          и полоска времени начинается с начала. */}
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
  // Отступ под каждой карточкой. В ЛР 3 был ItemSeparatorComponent, но разделитель —
  // отдельный элемент вне Animated.View: он не анимировался бы вместе с карточкой.
  // Отступ внутри обёртки уезжает и исчезает вместе с ней.
  item: {
    marginBottom: spacing.sm + 2,
  },
});
