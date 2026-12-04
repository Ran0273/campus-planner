// Плашка ошибки (ЛР 7): когда данные уже на экране, но обновление или действие
// не удалось. Кнопки «Повторить» и «закрыть» необязательные: показываются,
// только если передан обработчик.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import AppButton from './AppButton';
import AppText from './AppText';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  const { colors } = useTheme();
  return (
    <View
      // `${colors.danger}1A` — красный с прозрачностью 10%, как на экране входа.
      style={[styles.banner, { backgroundColor: `${colors.danger}1A`, borderColor: colors.danger }]}
      accessibilityRole="alert" // экранный диктор сразу прочитает ошибку
    >
      <Ionicons name="alert-circle" size={20} color={colors.danger} />
      <AppText variant="caption" tone="danger" style={styles.text}>
        {message}
      </AppText>
      {onRetry && <AppButton title="Повторить" size="sm" variant="secondary" onPress={onRetry} />}
      {onDismiss && (
        <Pressable onPress={onDismiss} hitSlop={8} accessibilityRole="button" accessibilityLabel="Скрыть ошибку">
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
  },
  text: {
    flex: 1, // текст занимает всё место между иконкой и кнопками
  },
});
