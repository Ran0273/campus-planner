// Поверхность-«карточка»: фон, рамка и скругление из темы.
//
// Композиция компонентов: Card ничего не знает о содержимом, она только
// оборачивает children. Внутри может быть форма, детали задачи, статистика.

import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

// StyleProp<ViewStyle> — тип prop style у View: объект, массив, false и т. д.
export default function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
