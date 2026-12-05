// Экран «Дедлайны» — маршрут /deadlines. Собственная функция ЛР 8.
//
// Это «календарный список» из примеров задания: активные задачи по группам
// Просрочено → Сегодня → Завтра → Ближайшие 7 дней → Позже.
//
// Новой архитектуры нет — только то, что уже освоено:
// - данные — тот же useTasksQuery (ЛР 7) с серверным фильтром status=active.
//   Ключ кэша совпадает с фильтром «Активные» на списке: если список уже открывали
//   с этим фильтром, экран покажет данные из кэша сразу;
// - группировка — чистые функции из utils/deadlines.ts (подход ЛР 3);
// - состояния загрузки, ошибки и пустого списка — LoadingState, EmptyState,
//   ErrorBanner (ЛР 7);
// - появление строк — entering из Reanimated (ЛР 4).
// SectionList — FlatList с заголовками групп: данные — массив { title, data }.

import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, SectionList, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { getErrorMessage } from '../../src/api/client';
import DeadlineRow from '../../src/components/task/DeadlineRow';
import AppText from '../../src/components/ui/AppText';
import EmptyState from '../../src/components/ui/EmptyState';
import ErrorBanner from '../../src/components/ui/ErrorBanner';
import LoadingState from '../../src/components/ui/LoadingState';
import Screen from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { useTasksQuery } from '../../src/features/tasks/useTasksQuery';
import { routes } from '../../src/navigation/routes';
import { spacing } from '../../src/theme/spacing';
import { countActiveWithoutDeadline, daysUntil, groupTasksByDeadline } from '../../src/utils/deadlines';

export default function DeadlinesScreen() {
  const { colors } = useTheme();
  // Только активные: у выполненной задачи дедлайна уже нет.
  const tasksQuery = useTasksQuery({ status: 'active' });
  const [isManualRefresh, setIsManualRefresh] = useState(false);

  const tasks = tasksQuery.data ?? [];
  // «Сегодня» — один раз на рендер, чтобы все строки считали дни от одной даты.
  const today = new Date();
  const sections = groupTasksByDeadline(tasks, today);
  const withoutDeadline = countActiveWithoutDeadline(tasks);

  async function handleRefresh() {
    setIsManualRefresh(true);
    await tasksQuery.refetch();
    setIsManualRefresh(false);
  }

  // Что показать, когда групп нет. Порядок проверок тот же, что на экране списка.
  function renderEmpty() {
    if (tasksQuery.isPending) return <LoadingState text="Загружаем дедлайны…" />;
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
    // Пустое состояние собственной функции (требование задания).
    return (
      <EmptyState
        icon="calendar-outline"
        title="Ближайших дедлайнов нет"
        description={
          withoutDeadline > 0
            ? `Активных задач без срока: ${withoutDeadline}. Срок можно добавить при редактировании.`
            : 'Активных задач нет. Срок указывается при создании задачи.'
        }
        actionLabel="Создать задачу"
        onAction={() => router.push(routes.newTask)}
      />
    );
  }

  // Ошибка фонового обновления, когда группы уже на экране.
  const backgroundError = tasksQuery.isError && tasksQuery.data ? getErrorMessage(tasksQuery.error) : null;

  return (
    <Screen padded={false}>
      <SectionList
        sections={sections}
        keyExtractor={(task) => task.id}
        // false — заголовок группы не «прилипает» к верху при прокрутке.
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <AppText variant="label" tone={section.key === 'overdue' ? 'danger' : 'default'}>
              {section.title}
            </AppText>
            <AppText variant="caption" tone="secondary">
              {section.data.length}
            </AppText>
          </View>
        )}
        renderItem={({ item }) => (
          <Animated.View entering={FadeInDown.duration(250)} style={styles.item}>
            <DeadlineRow
              task={item}
              days={daysUntil(item.dueDate, today)}
              onOpen={(id) => router.push(routes.taskDetails(id))}
            />
          </Animated.View>
        )}
        ListHeaderComponent={
          // undefined, а не null: так требует тип пропа у SectionList.
          backgroundError ? (
            <ErrorBanner message={backgroundError} onRetry={() => void tasksQuery.refetch()} />
          ) : undefined
        }
        ListEmptyComponent={renderEmpty()}
        // Подсказка под списком: задачи без срока здесь не показываются.
        ListFooterComponent={
          sections.length > 0 && withoutDeadline > 0 ? (
            <AppText variant="caption" tone="secondary" style={styles.footer}>
              Активных задач без срока: {withoutDeadline}. Они есть в общем списке.
            </AppText>
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefresh}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  item: {
    marginBottom: spacing.sm,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
