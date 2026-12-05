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
  const tasksQuery = useTasksQuery({ status: 'active' });
  const [isManualRefresh, setIsManualRefresh] = useState(false);

  const tasks = tasksQuery.data ?? [];
  const today = new Date();
  const sections = groupTasksByDeadline(tasks, today);
  const withoutDeadline = countActiveWithoutDeadline(tasks);

  async function handleRefresh() {
    setIsManualRefresh(true);
    await tasksQuery.refetch();
    setIsManualRefresh(false);
  }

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

  const backgroundError = tasksQuery.isError && tasksQuery.data ? getErrorMessage(tasksQuery.error) : null;

  return (
    <Screen padded={false}>
      <SectionList
        sections={sections}
        keyExtractor={(task) => task.id}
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
          backgroundError ? (
            <ErrorBanner message={backgroundError} onRetry={() => void tasksQuery.refetch()} />
          ) : undefined
        }
        ListEmptyComponent={renderEmpty()}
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
