import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import AppButton from '../ui/AppButton';
import AppText from '../ui/AppText';
import Card from '../ui/Card';

export default function AccountSection() {
  const { user, signOut, checkSession } = useAuth();
  const { colors } = useTheme();
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleCheck() {
    setIsChecking(true);
    setCheckResult(null);
    try {
      const currentUser = await checkSession();
      setCheckResult({ ok: true, text: `Сессия действительна: ${currentUser.name}` });
    } catch (error) {
      setCheckResult({ ok: false, text: getErrorMessage(error) });
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <Card style={styles.card}>
      <View style={styles.profile}>
        <Ionicons name="person-circle-outline" size={40} color={colors.primary} />
        <View style={styles.flex}>
          <AppText style={styles.name}>{user?.name ?? '—'}</AppText>
          <AppText variant="caption" tone="secondary">
            Логин: {user?.login ?? '—'}
          </AppText>
        </View>
      </View>

      {checkResult && (
        <AppText variant="caption" tone={checkResult.ok ? 'success' : 'danger'}>
          {checkResult.text}
        </AppText>
      )}

      <AppButton
        title={isChecking ? 'Проверка…' : 'Проверить сессию'}
        icon="shield-checkmark-outline"
        variant="secondary"
        loading={isChecking}
        onPress={handleCheck}
      />
      <AppButton title="Выйти" icon="log-out-outline" variant="danger" onPress={() => void signOut()} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md - 4,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
  },
  flex: {
    flex: 1,
  },
  name: {
    fontWeight: '600',
  },
});
