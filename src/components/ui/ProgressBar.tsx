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
  progress: number;
  height?: number;
}

export default function ProgressBar({ progress, height = 8 }: ProgressBarProps) {
  const { colors } = useTheme();
  const value = clamp(progress, 0, 1);

  const animatedValue = useSharedValue(value);

  useEffect(() => {
    animatedValue.value = withTiming(value, { duration: 600 });
  }, [value, animatedValue]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${animatedValue.value * 100}%`,
    backgroundColor: interpolateColor(
      animatedValue.value,
      [0, 0.5, 1],
      [colors.warning, colors.primary, colors.success],
    ),
  }));

  return (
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
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
