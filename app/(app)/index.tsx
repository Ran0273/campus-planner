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
//
// ЛР 7 (серверные данные, TanStack Query):
// - задачи — из useTasksQuery (GET /tasks), а не из контекста; контекст отдаёт только
//   UI-состояние (фильтр, сортировка, поиск, подсветка) через useTasksUi();
// - фильтр по статусу уходит на сервер (доп. задание) и становится частью ключа кэша;
// - состояния: первая загрузка, ошибка с «Повторить», пустой список, pull-to-refresh;
// - смена статуса и удаление — мутации (PATCH, DELETE).
//
// ЛР 8 (собственная функция «Дедлайны»):
// - в шапке навигатора — кнопка-календарь, ведёт на экран /deadlines;
// - над списком — плашка DeadlineSummary («Просрочено: 1 · Сегодня: 2»), если есть
//   срочные задачи. Считается по allTasksQuery — по всем задачам, без фильтра;
// - ошибки действий (смена статуса, удаление) — плашкой над списком, вне прокрутки:
//   раньше неудачная смена статуса свайпом или чекбоксом никак не показывалась.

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
  // ЛР 7: UI-состояние списка — в контексте (фильтр, сортировка, поиск, подсветка);
  // сами задачи — в кэше TanStack Query.
  const ui = useTasksUi();

  // Доп. задание: серверная фильтрация. 'all' — без параметра, иначе ?status=active|completed.
  // Статус попадает в ключ кэша ['tasks', userId, { status }] — у каждого фильтра своя запись.
  const statusParam = ui.statusFilter === 'all' ? undefined : ui.statusFilter;
  const tasksQuery = useTasksQuery({ status: statusParam });
  // Статистика и прогресс — по ВСЕМ задачам, поэтому нужен ещё список без фильтра.
  // При фильтре «Все» оба хука используют один и тот же ключ, и запрос уходит один.
  const allTasksQuery = useTasksQuery({});

  // Мутация целиком, а не только функция: нужны ещё error и reset (плашка ошибки ниже).
  const toggle = useToggleTaskStatus();
  // Удаление с подтверждением и кнопкой «Отменить» (ЛР 5), теперь через DELETE.
  const undoable = useUndoableDelete();
  // true, пока пользователь тянет список вниз (pull-to-refresh) и идёт обновление.
  const [isManualRefresh, setIsManualRefresh] = useState(false);

  // data — undefined, пока ответа ещё нет; ?? [] — тогда работаем с пустым массивом.
  const tasks = tasksQuery.data ?? [];
  const counts = countTasks(allTasksQuery.data ?? []);
  // Поиск и сортировка — на клиенте, теми же чистыми функциями из ЛР 3.
  // Фильтр уже применил сервер; повторная проверка статуса здесь ничего не меняет.
  const visibleTasks = selectVisibleTasks(tasks, {
    status: ui.statusFilter,
    query: ui.searchQuery,
    sort: ui.sortMode,
  });

  // Свайп и кнопки карточки сообщают только id (так устроены компоненты ЛР 4–5),
  // а мутациям нужна задача целиком (текущий статус, название для подтверждения).
  function findTask(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
  }
  function handleToggle(id: string) {
    const task = findTask(id);
    if (task) toggle.toggleTaskStatus(task);
  }
  function handleDelete(id: string) {
    const task = findTask(id);
    // void — результат (Promise) намеренно не ждём: ошибки хук покажет сам.
    if (task) void undoable.requestDelete(task);
  }

  // Pull-to-refresh: явный refetch обоих запросов. Promise.all ждёт, пока завершатся оба.
  async function handleRefresh() {
    setIsManualRefresh(true);
    await Promise.all([tasksQuery.refetch(), allTasksQuery.refetch()]);
    setIsManualRefresh(false);
  }

  function resetFilters() {
    ui.setStatusFilter('all');
    ui.setSearchQuery('');
  }

  // Что показать вместо списка, когда в нём нет карточек. Порядок проверок важен.
  function renderEmpty() {
    // 1. Первая загрузка: данных ещё нет вообще (isPending — «ещё ни одного ответа»).
    if (tasksQuery.isPending) return <LoadingState text="Загружаем задачи…" />;
    // 2. Ошибка, и показать нечего — текст ошибки и «Повторить» (refetch).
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
    // 3. У пользователя нет ни одной задачи.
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
    // 4. Задачи есть, но фильтр или поиск ничего не нашли.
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

  // Ошибка фонового обновления, когда старые данные уже на экране: список не прячем,
  // а показываем плашку над ним.
  const backgroundError = tasksQuery.isError && tasksQuery.data ? getErrorMessage(tasksQuery.error) : null;

  // Ошибка действия с карточкой. Статус: toggle.error хранит сама мутация, следующая
  // попытка или reset() его очищают. Удаление и «Отменить»: текст готовит useUndoableDelete.
  const toggleError = toggle.error ? `Не удалось изменить статус: ${getErrorMessage(toggle.error)}` : null;

  return (
    // padded={false}: отступы задаёт сам список (contentContainerStyle).
    <Screen padded={false}>
      <Stack.Screen
        options={{
          // ЛР 8: две кнопки в шапке — дедлайны и настройки.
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
      {/* Ошибки действий — НАД списком, а не в его шапке: шапка прокручивается вместе с
          карточками, и после свайпа внизу длинного списка плашку было бы не видно. */}
      {(toggleError || undoable.error) && (
        <View style={styles.actionErrors}>
          {toggleError && <ErrorBanner message={toggleError} onDismiss={toggle.reset} />}
          {undoable.error && <ErrorBanner message={undoable.error} onDismiss={undoable.clearError} />}
        </View>
      )}
      {/* Animated.FlatList — тот же FlatList, но умеет анимировать раскладку элементов.
          LinearTransition: когда карточка исчезает, остальные плавно занимают её место. */}
      <Animated.FlatList
        data={visibleTasks}
        keyExtractor={(task) => task.id}
        itemLayoutAnimation={LinearTransition.duration(250)}
        renderItem={({ item }) => (
          // entering — анимация при появлении элемента, exiting — при исчезновении.
          // FadeInDown: проявление со сдвигом сверху вниз; FadeOutLeft: уход влево.
          // Задача исчезает из data после ответа сервера и перезапроса списка,
          // а Reanimated доигрывает анимацию «снимка» карточки.
          <Animated.View
            entering={FadeInDown.duration(300)}
            exiting={FadeOutLeft.duration(250)}
            style={styles.item}
          >
            {/* Свайп вправо — смена статуса (PATCH), влево — удаление с подтверждением.
                Внутри — та же TaskCard из ЛР 4: нажатие по-прежнему открывает детали. */}
            <SwipeableTaskCard task={item} onSwipeRight={handleToggle} onSwipeLeft={handleDelete}>
              <TaskCard
                task={item}
                onOpen={(id) => router.push(routes.taskDetails(id))} // в маршрут — только id
                onEdit={(id) => router.push(routes.editTask(id))}
                onToggle={handleToggle}
                onDelete={handleDelete} // кнопка «Удалить» тоже спрашивает подтверждение
                isHighlighted={item.id === ui.lastCreatedId}
                onHighlightEnd={ui.clearLastCreatedId}
              />
            </SwipeableTaskCard>
          </Animated.View>
        )}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        // ЛР 7: pull-to-refresh. RefreshControl — стандартный индикатор «потяни вниз»;
        // refreshing — показывать ли его, onRefresh — что делать, когда потянули.
        refreshControl={
          <RefreshControl
            refreshing={isManualRefresh}
            onRefresh={handleRefresh}
            tintColor={colors.primary} // цвет индикатора на iOS
            colors={[colors.primary]} // и на Android
          />
        }
        // Вся шапка — один компонент. Экран передаёт ему значения и функции.
        // Под ней — плашка ошибки обновления (ЛР 7), когда список уже показан.
        ListHeaderComponent={
          <View style={styles.header}>
            {/* ЛР 8: срочные задачи — по всем задачам, а не по текущему фильтру. */}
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
        // Загрузка, ошибка или одно из двух пустых состояний (renderEmpty выше).
        ListEmptyComponent={renderEmpty()}
      />
      {/* Плашка «Отменить» — поверх списка, пока deletedTask не null.
          key={deletedTask.id}: при новом удалении плашка создаётся заново,
          и полоска времени начинается с начала. */}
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
    paddingBottom: spacing.xl * 3, // ЛР 7: место под плашку «Отменить», чтобы не закрывала последнюю карточку
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  // Отступ под каждой карточкой. В ЛР 3 был ItemSeparatorComponent, но разделитель —
  // отдельный элемент вне Animated.View: он не анимировался бы вместе с карточкой.
  // Отступ внутри обёртки уезжает и исчезает вместе с ней.
  item: {
    marginBottom: spacing.sm + 2,
  },
});
