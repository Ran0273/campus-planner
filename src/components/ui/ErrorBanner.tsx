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
      style={[styles.banner, { backgroundColor: `${colors.danger}1A`, borderColor: colors.danger }]}
      accessibilityRole="alert"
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
    flex: 1,
  },
});
