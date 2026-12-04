// Поле ввода с подписью и текстом ошибки (UI-кит, пункт 3 задания).
//
// В ЛР 2 форма для каждого поля писала три элемента: подпись <Text>, <TextInput>
// и условный <Text> с ошибкой. Теперь это одна строка: <AppInput label error />.

import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';

// Наследует все свойства TextInput (value, onChangeText, placeholder, maxLength...)
// и добавляет свои: подпись, ошибку, подсказку.
interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string; // есть текст — поле подсвечивается красным, под ним текст ошибки
  hint?: string; // подсказка под полем, когда ошибки нет
}

export default function AppInput({ label, error, hint, style, ...inputProps }: AppInputProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel={label}
        // Все остальные props передаём в TextInput как есть. Идут после значений
        // по умолчанию — значит, могут их переопределить.
        {...inputProps}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.cardMuted,
            borderColor: error ? colors.danger : colors.border,
          },
          style,
        ]}
      />
      {/* Под полем — ошибка, а если её нет — подсказка (если передана). */}
      {error ? (
        <Text style={[styles.helper, { color: colors.danger }]}>{error}</Text>
      ) : (
        hint && <Text style={[styles.helper, { color: colors.textSecondary }]}>{hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs + 2,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm + 2,
    fontSize: fontSize.md,
  },
  helper: {
    fontSize: fontSize.xs + 1,
  },
});
