// Состояние загрузки (ЛР 7): индикатор и подпись. Показывается при первой загрузке
// списка и задачи, пока данных ещё нет совсем.

import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import AppText from './AppText';

// text = 'Загрузка…' — значение по умолчанию, если подпись не передали.
export default function LoadingState({ text = 'Загрузка…' }: { text?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={text}>
      <ActivityIndicator size="large" color={colors.primary} />
      <AppText tone="secondary">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md - 4,
  },
});
