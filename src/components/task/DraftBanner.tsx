import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { TaskFormValues } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppText from '../ui/AppText';
import Card from '../ui/Card';

interface DraftBannerProps {
  draft: TaskFormValues;
  onRestore: () => void;
  onDiscard: () => void;
}

export default function DraftBanner({ draft, onRestore, onDiscard }: DraftBannerProps) {
  const { colors } = useTheme();

  return (
    <Card style={[styles.card, { borderColor: colors.primary }]}>
      <AppText variant="label">Найден черновик</AppText>
      <AppText tone="secondary" numberOfLines={2}>
        {draft.title || 'Без названия'} · {draft.subject || 'без предмета'}
      </AppText>
      <View style={styles.actions}>
        <AppButton title="Восстановить" size="sm" onPress={onRestore} />
        <AppButton title="Удалить черновик" size="sm" variant="secondary" onPress={onDiscard} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
