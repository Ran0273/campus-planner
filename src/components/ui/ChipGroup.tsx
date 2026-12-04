// Выбор одного значения из нескольких «таблеток».
//
// В ЛР 1–2 один и тот же код (map по вариантам → Pressable с подсветкой
// выбранного) был написан дважды: для приоритета в форме и для фильтра в списке.
// Теперь это один компонент; используется трижды: приоритет, фильтр, сортировка.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { fontSize, radius, spacing } from '../../theme/spacing';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

// Обобщённый (generic) компонент. T — тип значений: для приоритета это
// TaskPriority, для фильтра — TaskStatusFilter. <T extends string> — «любой
// строковый тип». Благодаря generic TypeScript не даст передать в onChange
// «чужое» значение: onChange для приоритета получит именно TaskPriority.
interface ChipGroupProps<T extends string> {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export default function ChipGroup<T extends string>({ options, value, onChange }: ChipGroupProps<T>) {
  const { colors } = useTheme();

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.chip,
              { borderColor: colors.border, backgroundColor: colors.card },
              isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.text,
                { color: isSelected ? colors.onPrimary : colors.text },
                isSelected && styles.textSelected,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  text: {
    fontSize: fontSize.sm,
  },
  textSelected: {
    fontWeight: '600',
  },
});
