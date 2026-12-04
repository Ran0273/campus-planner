// Экран деталей задачи — маршрут /task/[id].
//
// Квадратные скобки в имени файла — динамический сегмент: экран открывается
// для любого адреса вида /task/<что угодно>, а это «что угодно» приходит в
// параметр id. Например, /task/3 → id = '3'.

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PRIORITY_COLORS, PRIORITY_LABELS } from '../../src/components/TaskCard';
import TaskNotFound from '../../src/components/TaskNotFound';
import { useTasksContext } from '../../src/context/TasksContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function TaskDetailsScreen() {
  // useLocalSearchParams — параметры текущего маршрута.
  // <{ id: string }> подсказывает TypeScript, какие параметры ожидаем.
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, toggleTask, deleteTask } = useTasksContext();
  const { colors } = useTheme();

  // Из маршрута пришёл только id — сам объект ищем в общем состоянии.
  // find возвращает первую подходящую задачу или undefined, если такой нет.
  // Так экран всегда показывает актуальные данные: после toggleTask контекст
  // обновится, этот экран перерисуется и найдёт уже изменённую задачу.
  const task = tasks.find((item) => item.id === id);

  // Требование ЛР 2: нет такой задачи — показываем сообщение, а не падаем.
  if (!task) {
    return <TaskNotFound />;
  }

  function handleDelete() {
    // Проверка нужна TypeScript: внутри вложенной функции он не помнит,
    // что выше мы уже убедились, что task существует.
    if (!task) return;
    deleteTask(task.id);
    router.back(); // задачи больше нет — возвращаемся к списку
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

        {/* Row — маленький компонент ниже в этом же файле: «подпись — значение». */}
        <Row label="Предмет" value={task.subject} />
        <Row
          label="Приоритет"
          value={PRIORITY_LABELS[task.priority]}
          valueColor={PRIORITY_COLORS[task.priority]}
        />
        <Row label="Статус" value={task.isCompleted ? 'Выполнена' : 'Активна'} />
      </View>

      {/* Требование: на экране деталей можно изменить статус. */}
      <Pressable
        onPress={() => toggleTask(task.id)}
        style={[styles.button, { backgroundColor: colors.primary }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
          {task.isCompleted ? 'Вернуть в активные' : 'Отметить выполненной'}
        </Text>
      </Pressable>

      {/* И открыть редактирование — снова передаём только id. */}
      <Pressable
        onPress={() => router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })}
        style={[styles.button, styles.outlined, { borderColor: colors.border }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.text }]}>Редактировать</Text>
      </Pressable>

      <Pressable
        onPress={handleDelete}
        style={[styles.button, styles.outlined, { borderColor: colors.danger }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.danger }]}>Удалить</Text>
      </Pressable>
    </ScrollView>
  );
}

// Вспомогательный компонент строки. Не экспортируется — нужен только здесь.
// valueColor?: string — необязательный цвет значения (для приоритета).
function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      {/* ?? — «если слева undefined или null, взять правое». */}
      <Text style={[styles.rowValue, { color: valueColor ?? colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between', // подпись слева, значение справа
    gap: 12,
  },
  rowLabel: {
    fontSize: 15,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1, // длинное значение сжимается и переносится, а не вылезает за экран
    textAlign: 'right',
  },
  button: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outlined: {
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
