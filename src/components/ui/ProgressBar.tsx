// Анимированная полоса прогресса (ЛР 4, пункт 4 — «анимация, зависящая от числа»).
//
// Получает число от 0 до 1 и плавно доводит до него ширину полосы через withTiming.
// Цвет тоже зависит от числа: мало сделано — жёлтый, половина — синий, всё — зелёный.
// Компонент универсальный (лежит в ui/): о задачах он ничего не знает.

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { radius } from '../../theme/spacing';
import { clamp } from '../../utils/task';

interface ProgressBarProps {
  progress: number; // 0..1
  height?: number;
}

export default function ProgressBar({ progress, height = 8 }: ProgressBarProps) {
  const { colors } = useTheme();
  // Ограничиваем диапазоном 0..1 (требование задания): полоса не шире дорожки.
  const value = clamp(progress, 0, 1);

  // SharedValue — число, которое живёт на UI-потоке и меняется кадр за кадром.
  // Начальное значение — текущий прогресс, чтобы при первом показе не было анимации с нуля.
  const animatedValue = useSharedValue(value);

  // Прогресс изменился (отметили задачу) → плавно ведём полосу к новому значению.
  // withTiming — анимация за фиксированное время (здесь 600 мс) с плавным разгоном и торможением.
  // Источник истины — counts (считаются из списка задач); SharedValue только «догоняет» его на экране.
  useEffect(() => {
    animatedValue.value = withTiming(value, { duration: 600 });
  }, [value, animatedValue]);

  // useAnimatedStyle пересчитывает стиль каждый кадр, пока меняется animatedValue.
  // Функция внутри — worklet: Reanimated выполняет её на UI-потоке, без участия React.
  const barStyle = useAnimatedStyle(() => ({
    width: `${animatedValue.value * 100}%`,
    // interpolateColor: число 0 → warning, 0.5 → primary, 1 → success, между ними — смесь.
    backgroundColor: interpolateColor(
      animatedValue.value,
      [0, 0.5, 1],
      [colors.warning, colors.primary, colors.success],
    ),
  }));

  return (
    // Дорожка — обычный View. Анимируется только полоса внутри (Animated.View).
    <View
      style={[styles.track, { height, backgroundColor: colors.cardMuted, borderColor: colors.border }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      <Animated.View style={[styles.bar, barStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.pill,
    borderWidth: 1,
    overflow: 'hidden', // полоса не выходит за скругления дорожки
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
