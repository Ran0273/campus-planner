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
  const remaining = useSharedValue(1);

  useEffect(() => {
    remaining.value = withTiming(0, { duration: durationMs, easing: Easing.linear });
  }, [durationMs, remaining]);

  const timerStyle = useAnimatedStyle(() => ({ width: `${remaining.value * 100}%` }));

  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      exiting={FadeOutDown.duration(250)}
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
    flex: 1,
  },
  timer: {
    height: 3,
  },
});
