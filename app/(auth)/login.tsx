import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInputInstance, View } from 'react-native';

import { getErrorMessage } from '../../src/api/client';
import { useAuth } from '../../src/auth/AuthContext';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import AppText from '../../src/components/ui/AppText';
import Card from '../../src/components/ui/Card';
import Screen from '../../src/components/ui/Screen';
import { useTheme } from '../../src/context/ThemeContext';
import { spacing } from '../../src/theme/spacing';

interface LoginErrors {
  login?: string;
  password?: string;
}

export default function LoginScreen() {
  const { signIn, sessionError, retrySessionRestore } = useAuth();
  const { colors } = useTheme();
  const passwordRef = useRef<TextInputInstance>(null);

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  async function handleSubmit() {
    if (isSubmittingRef.current) return;

    const nextErrors: LoginErrors = {};
    if (!login.trim()) nextErrors.login = 'Введите логин';
    if (!password.trim()) nextErrors.password = 'Введите пароль';
    setErrors(nextErrors);
    if (nextErrors.login || nextErrors.password) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await signIn({ login: login.trim(), password });
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    } finally {
      setPassword('');
    }
  }

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Ionicons name="school-outline" size={56} color={colors.primary} />
            <AppText variant="title">Campus Planner</AppText>
            <AppText tone="secondary" style={styles.center}>
              Войдите учебной учётной записью, выданной преподавателем
            </AppText>
          </View>

          {sessionError && (
            <Card style={[styles.notice, { borderColor: colors.warning }]}>
              <AppText variant="label">Не удалось проверить сохранённую сессию</AppText>
              <AppText variant="caption" tone="secondary">
                {sessionError}
              </AppText>
              <AppButton title="Повторить проверку" size="sm" variant="secondary" onPress={retrySessionRestore} />
            </Card>
          )}

          <Card style={styles.form}>
            <AppInput
              label="Логин"
              value={login}
              onChangeText={(text) => {
                setLogin(text);
                if (errors.login) setErrors((prev) => ({ ...prev, login: undefined }));
              }}
              placeholder="student01"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={errors.login}
              editable={!isSubmitting}
            />
            <AppInput
              ref={passwordRef}
              label="Пароль"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Пароль"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
              error={errors.password}
              editable={!isSubmitting}
            />

            {submitError && (
              <View style={[styles.errorBox, { backgroundColor: `${colors.danger}1A` }]}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <AppText tone="danger" style={styles.flex}>
                  {submitError}
                </AppText>
              </View>
            )}

            <AppButton title={isSubmitting ? 'Вход…' : 'Войти'} onPress={handleSubmit} loading={isSubmitting} />
          </Card>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  center: {
    textAlign: 'center',
  },
  notice: {
    gap: spacing.xs + 2,
  },
  form: {
    gap: spacing.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: 10,
  },
});
