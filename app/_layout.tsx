// Корневой layout — «рамка» вокруг всех экранов приложения.
//
// Как устроен Expo Router: каждый файл в папке app/ — это экран, а путь к файлу —
// его адрес (маршрут):
//   app/index.tsx          → /                (список задач)
//   app/task/new.tsx       → /task/new        (создание)
//   app/task/[id].tsx      → /task/123        (детали; [id] — переменная часть адреса)
//   app/task/edit/[id].tsx → /task/edit/123   (редактирование)
//   app/settings.tsx       → /settings        (настройки)
// Файл _layout.tsx не экран: он оборачивает все экраны своей папки.
//
// В ЛР 1 точкой входа был index.ts → App.tsx. Теперь в package.json
// "main": "expo-router/entry" — роутер сам находит папку app/ и этот файл.

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider, // as — переименование при импорте (имя ThemeProvider занято нашим)
  Stack,
  type Theme,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TasksProvider } from '../src/context/TasksContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

// Провайдеры оборачивают весь навигатор, поэтому тема и задачи доступны на
// любом экране. Порядок важен: TasksProvider и RootNavigator внутри
// ThemeProvider, значит, могут вызывать useTheme().
//
// ЛР 5: GestureHandlerRootView — корневой контейнер обработки жестов из
// react-native-gesture-handler. Жесты (GestureDetector) работают только внутри него,
// поэтому он самый внешний. style={{ flex: 1 }} — занять весь экран, иначе высота
// контейнера будет нулевой и приложение не отобразится.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <TasksProvider>
            <RootNavigator />
          </TasksProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Отдельный компонент нужен потому, что useTheme() работает только ВНУТРИ
// ThemeProvider. В самом RootLayout провайдер ещё только создаётся.
function RootNavigator() {
  const { mode, colors, isLoading } = useTheme();

  // Требование ЛР 2: пока тема читается из AsyncStorage, не показывать
  // интерфейс в неверной теме. Показываем нейтральный экран со спиннером.
  // Ранний return: остальной код функции в этом случае не выполняется.
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // У навигатора своя тема (цвет заголовков, фон при переходах).
  // Берём стандартную светлую или тёмную и подменяем цвета на наши.
  const baseNavigationTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme: Theme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      {/* Иконки строки состояния (время, батарея): светлые на тёмной теме и наоборот. */}
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {/* Stack — стек экранов: новый экран кладётся сверху (push), «назад»
          снимает верхний (back). Так работает история переходов. */}
      <Stack
        // Общие настройки для всех экранов стека.
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text, // цвет заголовка и стрелки «назад»
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Заголовки экранов. name — путь файла внутри app/ без расширения. */}
        <Stack.Screen name="index" options={{ title: 'Campus Planner' }} />
        <Stack.Screen name="task/new" options={{ title: 'Новая задача' }} />
        <Stack.Screen name="task/[id]" options={{ title: 'Задача' }} />
        <Stack.Screen name="task/edit/[id]" options={{ title: 'Редактирование' }} />
        <Stack.Screen name="settings" options={{ title: 'Настройки' }} />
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
