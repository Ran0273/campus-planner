// Layout гостевой группы (auth) — ЛР 6. Доступна, только пока пользователь не вошёл
// (Stack.Protected guard={!isAuthenticated} в корневом layout).
// Сейчас здесь один экран — login. Заголовок не нужен: экран входа рисует свою шапку.

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
