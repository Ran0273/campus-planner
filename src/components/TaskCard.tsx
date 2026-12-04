// Карточка одной задачи в списке.
//
// Это «глупый» (презентационный) компонент: он только показывает задачу и
// сообщает родителю о нажатиях. Сам он ничего не хранит и ничего не меняет.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Task, TaskPriority } from '../types/task';

// Record<Ключ, Значение> — объект, у которого есть значение для КАЖДОГО ключа.
// Если добавить в TaskPriority четвёртый приоритет и забыть его здесь,
// TypeScript покажет ошибку. Так подписи никогда не разойдутся с типом.
const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#2E9D5B',
  medium: '#D98E04',
  high: '#D64545',
};

// Props — то, что карточке передаёт родитель (App.tsx). Интерфейс описывает,
// что она принимает: саму задачу и две функции-обработчика.
interface TaskCardProps {
  task: Task;
  // (id: string) => void — «функция, которая принимает строку и ничего не
  // возвращает». Карточка вызывает её, а что она делает — решает родитель.
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

// { task, onToggle, onDelete } — деструктуризация: достаём поля из объекта props
// сразу в переменные, чтобы не писать props.task, props.onToggle...
export default function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  const priorityColor = PRIORITY_COLORS[task.priority];

  return (
    // style принимает массив стилей: они накладываются слева направо.
    // task.isCompleted && styles.cardCompleted даёт false, если задача не выполнена,
    // а false в массиве стилей просто игнорируется.
    <View style={[styles.card, task.isCompleted && styles.cardCompleted]}>
      {/* Кружок-чекбокс. Pressable — всё, на что можно нажать. */}
      <Pressable
        // Стрелочная функция нужна, чтобы передать id. Если написать
        // onPress={onToggle(task.id)}, функция вызовется сразу при отрисовке.
        onPress={() => onToggle(task.id)}
        style={[styles.checkbox, task.isCompleted && styles.checkboxChecked]}
        // accessibility* — подсказки для экранного диктора (TalkBack/VoiceOver).
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel="Изменить статус задачи"
        hitSlop={8} // зона нажатия на 8 px шире кружка — по нему проще попасть пальцем
      >
        {/* Условный рендер: галочка появляется, только если задача выполнена. */}
        {task.isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </Pressable>

      <View style={styles.content}>
        {/* numberOfLines обрезает длинный текст многоточием — для узких экранов. */}
        <Text style={[styles.title, task.isCompleted && styles.titleCompleted]} numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={styles.subject} numberOfLines={1}>
          {task.subject}
        </Text>
        <View style={styles.metaRow}>
          {/* Стиль из StyleSheet + объект с цветом, который зависит от приоритета. */}
          <View style={[styles.badge, { borderColor: priorityColor }]}>
            <Text style={[styles.badgeText, { color: priorityColor }]}>
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>
          {/* Тернарный оператор: условие ? если_да : если_нет */}
          <Text style={styles.status}>{task.isCompleted ? 'Выполнена' : 'Активна'}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel="Удалить задачу"
        hitSlop={8}
      >
        <Text style={styles.deleteText}>Удалить</Text>
      </Pressable>
    </View>
  );
}

// StyleSheet.create — стили в стиле CSS, но в camelCase и без единиц измерения
// (числа — это независимые от плотности экрана пиксели).
// Раскладка во всех View — flexbox, по умолчанию сверху вниз (column).
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', // чекбокс, текст и кнопка — в одну строку
    alignItems: 'center', // выравнивание по вертикали
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E3E6EC',
    gap: 12, // расстояние между дочерними элементами
  },
  cardCompleted: {
    opacity: 0.6, // выполненная задача — бледнее
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13, // половина ширины → круг
    borderWidth: 2,
    borderColor: '#4F6BED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4F6BED',
  },
  checkmark: {
    color: '#FFFFFF',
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
    color: '#1B1F29',
  },
  titleCompleted: {
    textDecorationLine: 'line-through', // перечёркнутый заголовок
  },
  subject: {
    fontSize: 14,
    color: '#5B6372',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999, // очень большой радиус → «таблетка» со скруглёнными краями
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
    color: '#5B6372',
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  deleteText: {
    color: '#D64545',
    fontSize: 14,
    fontWeight: '600',
  },
});
