// Раскрывающийся блок с плавным изменением высоты (ЛР 4, пункт 2).
//
// Проблема: чтобы анимировать высоту от 0 до «высоты содержимого», эту высоту нужно знать,
// а у свёрнутого блока её не измерить. Решение:
// 1. Содержимое рисуется всегда, но абсолютно позиционировано (position: 'absolute'),
//    поэтому onLayout сообщает его настоящую высоту, даже когда блок свёрнут.
// 2. Внешний Animated.View получает высоту = высота содержимого × progress (0..1).
// 3. progress плавно меняется через withTiming при смене prop expanded.
// Высота у блока настоящая (а не наложение поверх), поэтому соседние элементы
// сдвигаются и ничего не перекрывается (требование задания).

import { ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface ExpandableSectionProps {
  expanded: boolean; // раскрыт ли блок — решает родитель
  children: ReactNode;
  duration?: number;
}

export default function ExpandableSection({ expanded, children, duration = 250 }: ExpandableSectionProps) {
  // progress — только «как блок выглядит сейчас» (0 — свёрнут, 1 — раскрыт).
  // Источник истины — prop expanded; SharedValue его не заменяет.
  const progress = useSharedValue(expanded ? 1 : 0);
  // Высота содержимого из onLayout. Тоже SharedValue: читается внутри useAnimatedStyle.
  const contentHeight = useSharedValue(0);

  // expanded изменился → плавно ведём progress к 1 или к 0.
  useEffect(() => {
    progress.value = withTiming(expanded ? 1 : 0, { duration });
  }, [expanded, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: contentHeight.value * progress.value,
    opacity: progress.value,
  }));

  return (
    <Animated.View
      style={[styles.wrapper, animatedStyle]}
      // Свёрнутый блок не ловит нажатия и скрыт от экранного диктора.
      pointerEvents={expanded ? 'auto' : 'none'}
      accessibilityElementsHidden={!expanded}
      importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
    >
      <View
        style={styles.content}
        onLayout={(event) => {
          // Запись в SharedValue не вызывает перерисовку React — меняется только стиль.
          contentHeight.value = event.nativeEvent.layout.height;
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden', // всё, что не влезает в текущую высоту, обрезается
  },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
