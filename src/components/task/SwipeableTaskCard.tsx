// Обёртка над карточкой, добавляющая свайп (ЛР 5).
//
// Свайп вправо — сменить статус, свайп влево — запросить удаление (с подтверждением).
// Если палец отпущен раньше порога, карточка пружиной возвращается на место.
//
// Устройство:
//   <View>                          ← обёртка, относительно неё позиционируются подложки
//     подложка «Выполнить» (зелёная, слева)   ← видна, когда карточка уехала вправо
//     подложка «Удалить» (красная, справа)    ← видна, когда карточка уехала влево
//     <GestureDetector gesture={pan}>
//       <Animated.View translateX>  ← сама карточка (TaskCard), двигается за пальцем
//
// Карточка из ЛР 4 не переписывается: её передают как children. Так TaskCard
// по-прежнему отвечает за внешний вид, а этот компонент — только за жест.

import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';

// Порог срабатывания (в пикселях): дальше — действие, ближе — просто возврат.
export const SWIPE_ACTION_THRESHOLD = 90;
// Ограничение смещения: дальше карточка за пальцем не едет.
export const MAX_SWIPE_DISTANCE = 130;
// С какого горизонтального смещения жест вообще начинается. Короткое движение пальца
// жестом не считается и остаётся обычным нажатием (пункт 5 задания).
const ACTIVATION_OFFSET = 15;
// Вертикальное смещение, после которого жест отменяется: пользователь прокручивает список.
const FAIL_OFFSET_Y = 12;

// Пружина возврата на место.
const RETURN_SPRING = { mass: 1, damping: 18, stiffness: 220 };

interface SwipeableTaskCardProps {
  task: Task;
  children: ReactNode; // сама карточка (TaskCard)
  onSwipeRight: (id: string) => void; // сменить статус
  onSwipeLeft: (id: string) => void; // запросить удаление
}

export default function SwipeableTaskCard({
  task,
  children,
  onSwipeRight,
  onSwipeLeft,
}: SwipeableTaskCardProps) {
  const { colors } = useTheme();
  // Смещение карточки по горизонтали. 0 — на месте, >0 — вправо, <0 — влево.
  // Это положение на экране, а не данные: статус задачи — в данных задачи (с ЛР 7 — с сервера).
  const translateX = useSharedValue(0);
  const isCompleted = task.status === 'completed';
  // Сохраняем id в константу: в worklet передаётся простое значение, а не весь объект task.
  const taskId = task.id;

  // Gesture.Pan() — «панорамный» жест: палец касается и ведёт.
  // Колбэки onUpdate и onEnd — worklet-функции: выполняются на UI-потоке, кадр за кадром.
  const pan = Gesture.Pan()
    // Начинать жест только после 15 px по горизонтали (в любую сторону).
    .activeOffsetX([-ACTIVATION_OFFSET, ACTIVATION_OFFSET])
    // Если палец ушёл по вертикали на 12 px раньше — это прокрутка списка, жест отменяется.
    .failOffsetY([-FAIL_OFFSET_Y, FAIL_OFFSET_Y])
    .onUpdate((event) => {
      // event.translationX — сколько палец прошёл по X от начала жеста.
      // Ограничиваем диапазоном [-MAX, MAX]: карточка не уезжает бесконечно.
      translateX.value = Math.min(Math.max(event.translationX, -MAX_SWIPE_DISTANCE), MAX_SWIPE_DISTANCE);
    })
    .onEnd(() => {
      // Палец отпущен. Порог пройден → действие. Само действие (toggleTaskStatus,
      // запрос удаления) — React-логика, она живёт на JS-потоке. Вызвать её прямо из
      // worklet нельзя, поэтому runOnJS(функция)(аргументы) — «выполни на JS-потоке».
      if (translateX.value > SWIPE_ACTION_THRESHOLD) {
        runOnJS(onSwipeRight)(taskId);
      } else if (translateX.value < -SWIPE_ACTION_THRESHOLD) {
        runOnJS(onSwipeLeft)(taskId);
      }
      // В любом случае карточка пружиной возвращается в 0. После свайпа вправо статус
      // меняется, и карточка сама плавно меняет вид (анимация статуса из ЛР 4).
      // После свайпа влево она возвращается, пока открыт диалог подтверждения.
      translateX.value = withSpring(0, RETURN_SPRING);
    });

  // Карточка сдвигается вслед за translateX.
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Подложки: чем дальше свайп, тем заметнее действие (пункт 2 задания).
  // interpolate переводит смещение в прозрачность: 0 px → 0, порог (90 px) → 1.
  // CLAMP — после порога прозрачность остаётся 1, а не растёт дальше.
  const completeActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
  // Иконка увеличивается при приближении к порогу (с половины пути до порога).
  // Дошла до полного размера — порог пройден, отпускание сработает.
  const completeIconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [SWIPE_ACTION_THRESHOLD * 0.5, SWIPE_ACTION_THRESHOLD],
          [0.7, 1.15],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));
  // Для свайпа влево смещение отрицательное, поэтому диапазон [-порог, 0].
  const deleteActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));
  const deleteIconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [-SWIPE_ACTION_THRESHOLD, -SWIPE_ACTION_THRESHOLD * 0.5],
          [1.15, 0.7],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View>
      {/* Подложка «Выполнить» / «Вернуть»: подпись зависит от текущего статуса. */}
      <Animated.View
        style={[styles.action, styles.actionComplete, { backgroundColor: colors.success }, completeActionStyle]}
      >
        <Animated.View style={completeIconStyle}>
          <Ionicons name={isCompleted ? 'refresh' : 'checkmark-done'} size={22} color={colors.onPrimary} />
        </Animated.View>
        <Text style={[styles.actionText, { color: colors.onPrimary }]}>
          {isCompleted ? 'Вернуть' : 'Выполнить'}
        </Text>
      </Animated.View>

      <Animated.View
        style={[styles.action, styles.actionDelete, { backgroundColor: colors.danger }, deleteActionStyle]}
      >
        <Text style={[styles.actionText, { color: colors.onPrimary }]}>Удалить</Text>
        <Animated.View style={deleteIconStyle}>
          <Ionicons name="trash" size={20} color={colors.onPrimary} />
        </Animated.View>
      </Animated.View>

      {/* GestureDetector связывает жест с элементом. Карточка рисуется последней —
          поверх подложек, и закрывает их, пока стоит на месте. */}
      <GestureDetector gesture={pan}>
        <Animated.View style={cardStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    // Подложка растянута на всю площадь под карточкой.
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  actionComplete: {
    justifyContent: 'flex-start', // содержимое у левого края — открывается при свайпе вправо
  },
  actionDelete: {
    justifyContent: 'flex-end', // у правого края — открывается при свайпе влево
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
});
