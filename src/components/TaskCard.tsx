// Карточка одной задачи в списке.
//
// Это «глупый» (презентационный) компонент: он только показывает задачу и
// сообщает родителю о нажатиях. Сам он ничего не хранит и ничего не меняет.
//
// Что изменилось с ЛР 1:
// - цвета берутся из темы (useTheme), а не прописаны в стилях;
// - нажатие на текст карточки открывает детали (новый prop onPress);
// - подписи и цвета приоритетов экспортируются: их использует экран деталей.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { Task, TaskPriority } from '../types/task';

// Record<TaskPriority, string> — для каждого приоритета обязано быть значение.
// export — теперь эти объекты нужны и экрану деталей (app/task/[id].tsx).
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

// Цвета приоритетов одинаковы в обеих темах, поэтому они не в палитре.
export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#2E9D5B',
  medium: '#D98E04',
  high: '#D64545',
};

interface TaskCardProps {
  task: Task;
  // Новое: нажали на текст карточки — экран списка откроет детали.
  onPress: (id: string) => void;
  // Карточка сама ничего не меняет: она только сообщает родителю, что нажали.
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onPress, onToggle, onDelete }: TaskCardProps) {
  // Тема приходит из контекста, а не через props: экран списка не обязан
  // пересылать цвета в каждую карточку.
  const { colors } = useTheme();
  const priorityColor = PRIORITY_COLORS[task.priority];

  return (
    // Массив стилей: постоянная часть из StyleSheet + цвета текущей темы +
    // стиль выполненной задачи (если она выполнена).
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        task.isCompleted && styles.cardCompleted,
      ]}
    >
      {/* Кружок-чекбокс: меняет статус. */}
      <Pressable
        onPress={() => onToggle(task.id)}
        style={[
          styles.checkbox,
          { borderColor: colors.primary },
          task.isCompleted && { backgroundColor: colors.primary },
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel="Изменить статус задачи"
        hitSlop={8}
      >
        {task.isCompleted && <Text style={[styles.checkmark, { color: colors.onPrimary }]}>✓</Text>}
      </Pressable>

      {/* Текстовая часть карточки стала нажимаемой: открывает детали задачи.
          Чекбокс и «Удалить» — отдельные Pressable, поэтому нажатие по ним
          не открывает детали. */}
      <Pressable
        onPress={() => onPress(task.id)}
        style={styles.content}
        accessibilityRole="button"
        // Шаблонная строка `...${выражение}...` — подставляет значение в текст.
        accessibilityLabel={`Открыть задачу ${task.title}`}
      >
        <Text
          style={[styles.title, { color: colors.text }, task.isCompleted && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        <Text style={[styles.subject, { color: colors.textSecondary }]} numberOfLines={1}>
          {task.subject}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { borderColor: priorityColor }]}>
            <Text style={[styles.badgeText, { color: priorityColor }]}>
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>
          <Text style={[styles.status, { color: colors.textSecondary }]}>
            {task.isCompleted ? 'Выполнена' : 'Активна'}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel="Удалить задачу"
        hitSlop={8}
      >
        <Text style={[styles.deleteText, { color: colors.danger }]}>Удалить</Text>
      </Pressable>
    </View>
  );
}

// В StyleSheet остались только размеры, отступы и шрифты.
// Все цвета переехали в JSX: они зависят от темы, а StyleSheet создаётся один раз.
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 15,
    fontWeight: '700',
  },
  content: {
    flex: 1, // текстовый блок занимает всё оставшееся место в строке
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  subject: {
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
