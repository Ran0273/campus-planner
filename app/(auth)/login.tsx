// Экран входа — маршрут /login (ЛР 6, пункт 2). Группа (auth): доступен только гостю.
//
// Логин и пароль хранятся только в состоянии этого экрана, пока идёт ввод.
// Пароль никуда не сохраняется и не выводится в консоль; после отправки поле очищается.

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

// Ошибки проверки полей, как в форме задачи: есть текст — поле подсвечено.
interface LoginErrors {
  login?: string;
  password?: string;
}

export default function LoginScreen() {
  const { signIn, sessionError, retrySessionRestore } = useAuth();
  const { colors } = useTheme();
  // Ссылка на поле пароля: по «Далее» на клавиатуре в поле логина переводим фокус сюда.
  const passwordRef = useRef<TextInputInstance>(null);

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null); // ошибка от сервера
  const [isSubmitting, setIsSubmitting] = useState(false); // для интерфейса: спиннер, блокировка полей
  // Требование: блокировать повторную отправку. ref меняется мгновенно (state — только
  // при следующем рендере), поэтому ловит даже два быстрых нажатия подряд.
  const isSubmittingRef = useRef(false);

  async function handleSubmit() {
    if (isSubmittingRef.current) return; // предыдущая отправка ещё идёт

    // Проверка полей до запроса: пустые — не отправляем.
    const nextErrors: LoginErrors = {};
    if (!login.trim()) nextErrors.login = 'Введите логин';
    if (!password.trim()) nextErrors.password = 'Введите пароль';
    setErrors(nextErrors);
    if (nextErrors.login || nextErrors.password) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      // trim() — у логина убираем случайные пробелы. У пароля — нет: пробел может быть его частью.
      await signIn({ login: login.trim(), password });
      // Успех: корневой layout сам откроет раздел (app), этот экран исчезнет —
      // поэтому флаги отправки здесь не сбрасываем.
    } catch (error) {
      setSubmitError(getErrorMessage(error)); // «Неверный логин или пароль.», «Нет соединения…»
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    } finally {
      // finally выполняется и при успехе, и при ошибке: пароль после отправки не храним.
      setPassword('');
    }
  }

  return (
    // edges с 'top': у этого экрана нет заголовка, отступ от выреза экрана нужен сверху тоже.
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      {/* KeyboardAvoidingView сдвигает содержимое, чтобы клавиатура не закрыла поля.
          На iOS нужен behavior="padding", на Android система делает это сама. */}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Ionicons name="school-outline" size={56} color={colors.primary} />
            <AppText variant="title">Campus Planner</AppText>
            <AppText tone="secondary" style={styles.center}>
              Войдите учебной учётной записью, выданной преподавателем
            </AppText>
          </View>

          {/* Сохранённую сессию не удалось проверить из-за сети (не 401): токен ещё
              хранится, можно повторить проверку без ввода пароля. */}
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
                // Пользователь начал исправлять — убираем ошибку поля.
                if (errors.login) setErrors((prev) => ({ ...prev, login: undefined }));
              }}
              placeholder="student01"
              autoCapitalize="none" // без автоматической заглавной буквы
              autoCorrect={false} // без автозамены
              autoComplete="username" // подсказки менеджера паролей
              textContentType="username"
              returnKeyType="next" // кнопка «Далее» на клавиатуре
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={errors.login}
              editable={!isSubmitting} // во время входа поля заблокированы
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
              secureTextEntry // символы пароля скрыты точками
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="go" // кнопка «Войти» на клавиатуре
              onSubmitEditing={handleSubmit}
              error={errors.password}
              editable={!isSubmitting}
            />

            {submitError && (
              // `${colors.danger}1A` — тот же красный с прозрачностью 10% (1A в шестнадцатеричной).
              <View style={[styles.errorBox, { backgroundColor: `${colors.danger}1A` }]}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <AppText tone="danger" style={styles.flex}>
                  {submitError}
                </AppText>
              </View>
            )}

            {/* loading — кнопка показывает спиннер и не нажимается. */}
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
    justifyContent: 'center', // форма по центру экрана по вертикали
    gap: spacing.md,
    width: '100%',
    maxWidth: 480, // на широком экране (планшет, браузер) форма не растягивается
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
