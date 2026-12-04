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

export const SWIPE_ACTION_THRESHOLD = 90;
export const MAX_SWIPE_DISTANCE = 130;
const ACTIVATION_OFFSET = 15;
const FAIL_OFFSET_Y = 12;

const RETURN_SPRING = { mass: 1, damping: 18, stiffness: 220 };

interface SwipeableTaskCardProps {
  task: Task;
  children: ReactNode;
  onSwipeRight: (id: string) => void;
  onSwipeLeft: (id: string) => void;
}

export default function SwipeableTaskCard({
  task,
  children,
  onSwipeRight,
  onSwipeLeft,
}: SwipeableTaskCardProps) {
  const { colors } = useTheme();
  const translateX = useSharedValue(0);
  const isCompleted = task.status === 'completed';
  const taskId = task.id;

  const pan = Gesture.Pan()
    .activeOffsetX([-ACTIVATION_OFFSET, ACTIVATION_OFFSET])
    .failOffsetY([-FAIL_OFFSET_Y, FAIL_OFFSET_Y])
    .onUpdate((event) => {
      translateX.value = Math.min(Math.max(event.translationX, -MAX_SWIPE_DISTANCE), MAX_SWIPE_DISTANCE);
    })
    .onEnd(() => {
      if (translateX.value > SWIPE_ACTION_THRESHOLD) {
        runOnJS(onSwipeRight)(taskId);
      } else if (translateX.value < -SWIPE_ACTION_THRESHOLD) {
        runOnJS(onSwipeLeft)(taskId);
      }
      translateX.value = withSpring(0, RETURN_SPRING);
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const completeActionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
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

      <GestureDetector gesture={pan}>
        <Animated.View style={cardStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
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
    justifyContent: 'flex-start',
  },
  actionDelete: {
    justifyContent: 'flex-end',
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
});
