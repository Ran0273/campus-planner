// Layout защищённой группы (app) — ЛР 6. Сюда попадает только вошедший пользователь
// (условие — в корневом layout: Stack.Protected guard={isAuthenticated}).
//
// Это тот самый стек с заголовками, что до ЛР 6 был в корневом layout: просто
// переехал сюда вместе с экранами.

import { Stack } from 'expo-router';

import { useTheme } from '../../src/context/ThemeContext';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      // Общие настройки для всех экранов стека.
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text, // цвет заголовка и стрелки «назад»
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {/* name — путь файла внутри ЭТОЙ папки (app/(app)/) без расширения. */}
      <Stack.Screen name="index" options={{ title: 'Campus Planner' }} />
      <Stack.Screen name="task/new" options={{ title: 'Новая задача' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Задача' }} />
      <Stack.Screen name="task/edit/[id]" options={{ title: 'Редактирование' }} />
      <Stack.Screen name="settings" options={{ title: 'Настройки' }} />
      {/* ЛР 8: собственная функция — дедлайны по группам. */}
      <Stack.Screen name="deadlines" options={{ title: 'Дедлайны' }} />
    </Stack>
  );
}
