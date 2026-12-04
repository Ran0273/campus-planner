// Универсальная кнопка (UI-кит, пункт 3 задания).
//
// Требование: варианты primary и secondary, состояние disabled; кнопка не должна
// содержать конкретный текст вроде «Добавить задачу» — текст и действие передаёт
// тот, кто её использует. В ЛР 2 каждая кнопка была отдельным Pressable со своими
// стилями; теперь все кнопки приложения — это AppButton.

import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger';
// Тип имени иконки берём из самого компонента Ionicons: ComponentProps<...>['name'].
// Опечатка в имени иконки станет ошибкой типов.
type IconName = ComponentProps<typeof Ionicons>['name'];

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean; // показать индикатор и заблокировать повторное нажатие
  icon?: IconName;
  size?: 'md' | 'sm';
  style?: StyleProp<ViewStyle>;
}

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  size = 'md',
  style,
}: AppButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  // Цвета варианта из темы. { ... }[variant] — берём из объекта нужный вариант.
  const palette = {
    primary: { background: colors.primary, border: colors.primary, text: colors.onPrimary },
    secondary: { background: 'transparent', border: colors.border, text: colors.text },
    danger: { background: 'transparent', border: colors.danger, text: colors.danger },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled} // нажатие не сработает
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      // style может быть функцией: Pressable передаёт в неё { pressed } —
      // нажата ли кнопка сейчас. Так делаем отклик на нажатие (бледнее).
      style={({ pressed }) => [
        styles.button,
        size === 'sm' && styles.buttonSmall,
        { backgroundColor: palette.background, borderColor: palette.border },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {/* Слева от текста: спиннер при загрузке, иначе иконка (если передана). */}
        {loading ? (
          <ActivityIndicator size="small" color={palette.text} />
        ) : (
          icon && <Ionicons name={icon} size={18} color={palette.text} />
        )}
        <Text
          style={[styles.title, size === 'sm' && styles.titleSmall, { color: palette.text }]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  buttonSmall: {
    minHeight: 34,
    paddingHorizontal: spacing.md - 4,
    borderRadius: radius.pill,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '600',
    flexShrink: 1,
  },
  titleSmall: {
    fontSize: fontSize.sm,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
