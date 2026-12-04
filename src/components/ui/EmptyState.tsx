// Пустое состояние: иконка, заголовок, описание и (необязательно) действие
// (UI-кит, пункт 3 задания).
//
// Используется в трёх местах: пустой список, пустой результат поиска
// (доп. задание) и ненайденная задача. В ЛР 1–2 это были три разных куска разметки.

import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import AppButton from './AppButton';
import AppText from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string; // кнопка появится, только если передать и подпись, и действие
  onAction?: () => void;
}

export default function EmptyState({
  icon = 'file-tray-outline',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={48} color={colors.textSecondary} />
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      {description && (
        <AppText tone="secondary" style={styles.center}>
          {description}
        </AppText>
      )}
      {/* Компонент из UI-кита внутри другого компонента UI-кита — тоже композиция. */}
      {actionLabel && onAction && (
        <AppButton title={actionLabel} onPress={onAction} style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  center: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.sm,
    alignSelf: 'stretch', // кнопка на всю ширину
  },
});
