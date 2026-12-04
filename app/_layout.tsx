// Корневой layout — «рамка» вокруг всех экранов приложения.
//
// ЛР 6: экраны разделены на две группы маршрутов. Папка в скобках — группа:
// она объединяет экраны, но в адрес НЕ попадает:
//   app/(auth)/login.tsx          → /login           (вход, для гостя)
//   app/(app)/index.tsx           → /                (список задач)
//   app/(app)/task/new.tsx        → /task/new        (создание)
//   app/(app)/task/[id].tsx       → /task/123        (детали)
//   app/(app)/task/edit/[id].tsx  → /task/edit/123   (редактирование)
//   app/(app)/settings.tsx        → /settings        (настройки)
// Адреса экранов задач остались прежними — ссылки (routes.ts) менять не пришлось.
// У каждой группы свой _layout.tsx; этот файл — общий над ними.
//
// Точка входа — "main": "expo-router/entry" в package.json: роутер сам находит
// папку app/ и этот файл.

import { ThemeProvider as NavigationThemeProvider, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { TasksProvider } from '../src/context/TasksContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { createNavigationTheme } from '../src/theme/navigationTheme';

// Провайдеры оборачивают весь навигатор, поэтому тема, сессия и задачи доступны
// на любом экране. Порядок важен: AuthProvider внутри ThemeProvider, а
// RootNavigator внутри обоих, значит, может вызывать и useTheme(), и useAuth().
//
// ЛР 5: GestureHandlerRootView — корневой контейнер жестов; самый внешний,
// style={{ flex: 1 }} — иначе высота будет нулевой.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <TasksProvider>
              <RootNavigator />
            </TasksProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Отдельный компонент: useTheme() и useAuth() работают только ВНУТРИ провайдеров.
function RootNavigator() {
  // isLoading: isThemeLoading — переименование при деструктуризации: у обоих хуков
  // поле называется isLoading, а нужны оба.
  const { mode, colors, isLoading: isThemeLoading } = useTheme();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  // 1. Пока читаются тема и сессия, никуда не перенаправляем — показываем загрузку.
  // Иначе на долю секунды мелькнул бы экран входа у уже вошедшего пользователя.
  if (isThemeLoading || isAuthLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // 2. Пункт 4 задания — защищённые маршруты. Stack.Protected: экраны внутри
  // доступны, только пока guard = true.
  //   - гость (isAuthenticated = false) видит только (auth);
  //   - после входа (auth) закрывается, открывается (app) — переход происходит сам,
  //     экрану входа не нужно вызывать router.replace;
  //   - после выхода — наоборот.
  // redirectTo — куда отправить при попытке открыть закрытый экран: прямой переход
  // на /task/123 без сессии вернёт на /login, а /login после входа — на /.
  return (
    <NavigationThemeProvider value={createNavigationTheme(mode, colors)}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {/* headerShown: false — у корневого стека заголовка нет: заголовки рисует
          стек группы (app), иначе их было бы два друг над другом. */}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={isAuthenticated} redirectTo="/login">
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
