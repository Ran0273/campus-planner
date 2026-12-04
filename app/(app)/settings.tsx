// Экран настроек — маршрут /settings. Аккаунт (ЛР 6) и выбор светлой или тёмной темы.
//
// Что изменилось с ЛР 2: каркас — Screen, поверхность — Card, текст — AppText,
// радиокнопка — иконка Ionicons. Логика та же: setMode из контекста темы.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import AccountSection from '../../src/components/settings/AccountSection';
import AppText from '../../src/components/ui/AppText';
import Card from '../../src/components/ui/Card';
import Screen from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { ThemeMode } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

const THEME_OPTIONS: { value: ThemeMode; label: string; description: string }[] = [
  { value: 'light', label: 'Светлая', description: 'Светлый фон и тёмный текст' },
  { value: 'dark', label: 'Тёмная', description: 'Тёмный фон, меньше нагрузка на глаза' },
];

export default function SettingsScreen() {
  const { mode, colors, setMode } = useTheme();

  return (
    <Screen scroll>
      {/* ЛР 6: кто вошёл, проверка сессии и выход. */}
      <AppText variant="label" tone="secondary">
        АККАУНТ
      </AppText>
      <AccountSection />

      <AppText variant="label" tone="secondary">
        ТЕМА ОФОРМЛЕНИЯ
      </AppText>
      {/* padding: 0 — у вариантов свои отступы, разделитель на всю ширину карточки. */}
      <Card style={styles.card}>
        {THEME_OPTIONS.map((option, index) => {
          const isSelected = option.value === mode;
          return (
            <Pressable
              key={option.value}
              onPress={() => setMode(option.value)}
              style={[styles.option, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.optionText}>
                <AppText variant="body" style={styles.optionLabel}>
                  {option.label}
                </AppText>
                <AppText variant="caption" tone="secondary">
                  {option.description}
                </AppText>
              </View>
              <Ionicons
                name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={isSelected ? colors.primary : colors.textSecondary}
              />
            </Pressable>
          );
        })}
      </Card>
      <AppText variant="caption" tone="secondary">
        Выбор сохраняется и применяется при следующем запуске.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md - 2,
    gap: spacing.md - 4,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontWeight: '600',
  },
});
