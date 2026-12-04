// Карточка задачи в списке.
//
// Что изменилось с ЛР 3 (ЛР 4 — анимации на Reanimated):
// 1. Смена статуса анимирована пружиной (withSpring): фон и прозрачность карточки,
//    заливка кружка и «отскок» галочки.
// 2. Кнопка «Подробнее» раскрывает блок с предметом, сроком, датой создания и
//    действиями «Открыть / Изменить / Удалить» (ExpandableSection, withTiming).
//    Предмет и кнопка удаления переехали из шапки карточки в этот блок.
// 3. Доп. задание: только что созданная карточка кратко подсвечивается (withSequence).
// Появление и исчезновение карточки целиком — entering/exiting на экране списка.
//
// Главное правило задания: SharedValue не хранит данные. Статус задачи — task.status
// из данных задачи (ЛР 3–6 — useTasks(), с ЛР 7 — сервер); SharedValue только
// плавно «догоняет» его на экране.

import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { STATUS_LABELS } from '../../constants/task';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { formatDateKey, formatDateTime } from '../../utils/date';
import { isOverdue } from '../../utils/task';
import AppButton from '../ui/AppButton';
import AppText from '../ui/AppText';
import ExpandableSection from '../ui/ExpandableSection';
import PriorityBadge from './PriorityBadge';

// Настройки пружины для реакции на нажатие (смена статуса).
// stiffness — жёсткость (чем больше, тем быстрее), damping — затухание (чем больше,
// тем меньше колебаний), mass — масса. Указаны явно: значения по умолчанию в
// Reanimated 4 дают слишком долгое «болтание».
const STATUS_SPRING = { mass: 1, damping: 15, stiffness: 200 };

interface TaskCardProps {
  task: Task;
  // Карточка сама ничего не меняет: она только сообщает родителю, что нажали.
  onOpen: (id: string) => void; // было onPress в ЛР 3
  onEdit: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  // Доп. задание ЛР 4: подсветить только что созданную задачу.
  isHighlighted?: boolean;
  onHighlightEnd?: () => void;
}

export default function TaskCard({
  task,
  onOpen,
  onEdit,
  onToggle,
  onDelete,
  isHighlighted = false,
  onHighlightEnd,
}: TaskCardProps) {
  const { colors } = useTheme();
  // Раскрыта ли карточка — обычное UI-состояние. После перезапуска не сохраняется
  // (задание это разрешает) и другим компонентам не нужно.
  const [isExpanded, setIsExpanded] = useState(false);
  const isCompleted = task.status === 'completed';
  const overdue = isOverdue(task);

  // --- 1. Анимация статуса (withSpring) -------------------------------------------
  // statusProgress: 0 — активна, 1 — выполнена. Начальное значение — текущий статус,
  // поэтому при первом показе карточка сразу в нужном виде, без анимации.
  const statusProgress = useSharedValue(isCompleted ? 1 : 0);

  // Статус задачи изменился → пружиной ведём statusProgress к новому значению.
  // Зависимость — isCompleted (данные). Сам статус в SharedValue не записывается.
  useEffect(() => {
    statusProgress.value = withSpring(isCompleted ? 1 : 0, STATUS_SPRING);
  }, [isCompleted, statusProgress]);

  // Пружина немного «перелетает» за 1 и обратно. Для фона и прозрачности перелёт
  // не нужен, поэтому interpolate с Extrapolation.CLAMP обрезает значение по краям.
  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(statusProgress.value, [0, 1], [colors.card, colors.cardMuted]),
    // interpolate: 0 → 1 (непрозрачная), 1 → 0.7 (приглушённая выполненная задача).
    opacity: interpolate(statusProgress.value, [0, 1], [1, 0.7], Extrapolation.CLAMP),
  }));
  // Заливка кружка: от прозрачного primary (`…00` — альфа-канал 0) к сплошному.
  const checkboxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      statusProgress.value,
      [0, 1],
      [`${colors.primary}00`, colors.primary],
    ),
  }));
  // Галочка: масштаб без CLAMP — пружина даёт лёгкий «отскок» (масштаб чуть больше 1).
  const checkmarkStyle = useAnimatedStyle(() => ({
    opacity: statusProgress.value,
    transform: [{ scale: statusProgress.value }],
  }));

  // --- 2. Стрелка «Подробнее» (withTiming) -----------------------------------------
  // Сам блок раскрывает ExpandableSection; здесь только поворот стрелки на 180°.
  const chevronRotation = useSharedValue(0);
  useEffect(() => {
    chevronRotation.value = withTiming(isExpanded ? 180 : 0, { duration: 250 });
  }, [isExpanded, chevronRotation]);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  // --- 3. Подсветка новой карточки (доп. задание) ----------------------------------
  // Последовательность: карточка въезжает со смещением (entering в списке, ~300 мс) →
  // рамка вспыхивает → медленно гаснет.
  const highlight = useSharedValue(0);
  useEffect(() => {
    if (!isHighlighted) return;
    // withDelay ждёт, пока карточка доедет; withSequence запускает анимации по очереди.
    highlight.value = withDelay(
      350,
      withSequence(withTiming(1, { duration: 250 }), withTiming(0, { duration: 900 })),
    );
    // После анимации сбрасываем lastCreatedId в контексте, чтобы подсветка не
    // повторилась, например при возврате на экран.
    const timer = setTimeout(() => onHighlightEnd?.(), 1600);
    // Уборка: карточка исчезла раньше — таймер не нужен.
    return () => clearTimeout(timer);
  }, [isHighlighted, onHighlightEnd, highlight]);
  const highlightStyle = useAnimatedStyle(() => ({ opacity: highlight.value }));

  return (
    <Animated.View style={[styles.card, { borderColor: colors.border }, cardStyle]}>
      {/* Слой подсветки поверх карточки. pointerEvents="none" — не мешает нажатиям. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.highlight,
          { borderColor: colors.primary, backgroundColor: `${colors.primary}1F` },
          highlightStyle,
        ]}
      />

      <View style={styles.row}>
        <Pressable
          onPress={() => onToggle(task.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isCompleted }}
          accessibilityLabel="Изменить статус задачи"
          hitSlop={8}
        >
          <Animated.View style={[styles.checkbox, { borderColor: colors.primary }, checkboxStyle]}>
            {/* Галочка есть всегда, видимость задаёт анимация (opacity и scale). */}
            <Animated.View style={checkmarkStyle}>
              <Ionicons name="checkmark" size={16} color={colors.onPrimary} />
            </Animated.View>
          </Animated.View>
        </Pressable>

        <Pressable
          onPress={() => onOpen(task.id)}
          style={styles.content}
          accessibilityRole="button"
          accessibilityLabel={`Открыть задачу ${task.title}`}
        >
          <AppText style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={2}>
            {task.title}
          </AppText>
          <View style={styles.metaRow}>
            <PriorityBadge priority={task.priority} />
            <AppText variant="caption" tone="secondary">
              {STATUS_LABELS[task.status]}
            </AppText>
            {overdue && (
              <AppText variant="caption" tone="danger" style={styles.overdue}>
                Просрочено
              </AppText>
            )}
          </View>
        </Pressable>
      </View>

      {/* Кнопка «Подробнее»: переключает isExpanded. Повторное нажатие сворачивает. */}
      <Pressable
        onPress={() => setIsExpanded((value) => !value)}
        style={styles.moreButton}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        hitSlop={6}
      >
        <AppText variant="caption" tone="primary" style={styles.moreText}>
          {isExpanded ? 'Свернуть' : 'Подробнее'}
        </AppText>
        <Animated.View style={chevronStyle}>
          <Ionicons name="chevron-down" size={14} color={colors.primary} />
        </Animated.View>
      </Pressable>

      <ExpandableSection expanded={isExpanded}>
        <View style={[styles.details, { borderTopColor: colors.border }]}>
          <DetailLine label="Предмет" value={task.subject} />
          <DetailLine
            label="Срок"
            value={task.dueDate ? formatDateKey(task.dueDate) : 'не указан'}
            danger={overdue}
          />
          <DetailLine label="Создана" value={formatDateTime(task.createdAt)} />
          <View style={styles.actions}>
            <AppButton title="Открыть" size="sm" onPress={() => onOpen(task.id)} />
            <AppButton title="Изменить" size="sm" variant="secondary" onPress={() => onEdit(task.id)} />
            <AppButton title="Удалить" size="sm" variant="danger" onPress={() => onDelete(task.id)} />
          </View>
        </View>
      </ExpandableSection>
    </Animated.View>
  );
}

// Строка «подпись — значение» в раскрытом блоке. Используется только здесь,
// поэтому объявлена в этом же файле, а не вынесена в ui/.
function DetailLine({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.detailLine}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="caption" tone={danger ? 'danger' : 'default'} style={styles.detailValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 4,
    gap: spacing.sm,
    overflow: 'hidden', // слой подсветки не выходит за скругления
  },
  highlight: {
    // Растянуть слой на всю карточку: прижать ко всем четырём краям.
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontWeight: '600',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  overdue: {
    fontWeight: '600',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    // Выравнивание по тексту заголовка: ширина кружка + отступ между ним и текстом.
    marginLeft: 26 + spacing.md - 4,
  },
  moreText: {
    fontWeight: '600',
  },
  details: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    gap: spacing.xs + 2,
  },
  detailLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md - 4,
  },
  detailValue: {
    flexShrink: 1, // длинное значение переносится, а не выталкивает подпись
    textAlign: 'right',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
