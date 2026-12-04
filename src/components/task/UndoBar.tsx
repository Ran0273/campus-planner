// Плашка «Удалено: … · Отменить» внизу экрана (доп. задание ЛР 5).
//
// Появляется и исчезает с анимацией (entering/exiting из ЛР 4). Тонкая полоска внизу
// плашки показывает, сколько времени осталось до исчезновения кнопки.
// Сколько показывать плашку, решает хук useUndoableDelete; здесь только внешний вид.

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import AppButton from '../ui/AppButton';
import AppText from '../ui/AppText';

interface UndoBarProps {
  title: string;
  durationMs: number;
  onUndo: () => void;
}

export default function UndoBar({ title, durationMs, onUndo }: UndoBarProps) {
  const { colors } = useTheme();
  // Доля оставшегося времени: 1 — только что удалили, 0 — время вышло.
  const remaining = useSharedValue(1);

  // При появлении плашки полоска равномерно (Easing.linear) уменьшается за durationMs.
  // Равномерно, а не с разгоном, потому что это индикатор времени.
  useEffect(() => {
    remaining.value = withTiming(0, { duration: durationMs, easing: Easing.linear });
  }, [durationMs, remaining]);

  const timerStyle = useAnimatedStyle(() => ({ width: `${remaining.value * 100}%` }));

  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      exiting={FadeOutDown.duration(250)} // исчезновение с анимацией (требование доп. задания)
      // Цвета «наоборот» (фон — цвет текста, текст — цвет фона): плашка выделяется в любой теме.
      style={[styles.bar, { backgroundColor: colors.text }]}
    >
      <View style={styles.row}>
        <AppText style={[styles.text, { color: colors.background }]} numberOfLines={1}>
          Удалено: «{title}»
        </AppText>
        <AppButton title="Отменить" size="sm" onPress={onUndo} />
      </View>
      <Animated.View style={[styles.timer, { backgroundColor: colors.primary }, timerStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    // Плашка поверх списка, прижата к низу экрана.
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  text: {
    flex: 1, // длинное название обрезается, кнопка остаётся на месте
  },
  timer: {
    height: 3,
  },
});
