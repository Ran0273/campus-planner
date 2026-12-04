// Экран настроек — маршрут /settings. Выбор светлой или тёмной темы.
//
// Сам экран ничего не хранит: текущая тема и функция смены приходят из
// контекста темы. setMode применяет тему сразу во всём приложении
// и сохраняет её в AsyncStorage (см. src/context/ThemeContext.tsx).

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemeMode, useTheme } from '../src/context/ThemeContext';

const THEME_OPTIONS: { value: ThemeMode; label: string; description: string }[] = [
  { value: 'light', label: 'Светлая', description: 'Светлый фон и тёмный текст' },
  { value: 'dark', label: 'Тёмная', description: 'Тёмный фон, меньше нагрузка на глаза' },
];

export default function SettingsScreen() {
  const { mode, colors, setMode } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Тема оформления</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* map передаёт вторым аргументом индекс элемента — по нему рисуем
            разделитель между вариантами (у первого варианта его нет). */}
        {THEME_OPTIONS.map((option, index) => {
          const isSelected = option.value === mode;
          return (
            <Pressable
              key={option.value}
              onPress={() => setMode(option.value)}
              style={[
                styles.option,
                index > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.optionText}>
                <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
                <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                  {option.description}
                </Text>
              </View>
              {/* Радиокнопка: круг с точкой внутри у выбранного варианта. */}
              <View
                style={[
                  styles.radio,
                  { borderColor: isSelected ? colors.primary : colors.border },
                ]}
              >
                {isSelected && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        Выбор сохраняется и применяется при следующем запуске.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase', // заглавными буквами
    marginBottom: 8,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  hint: {
    fontSize: 13,
    marginTop: 10,
  },
});
