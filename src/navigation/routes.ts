// Все адреса экранов в одном месте.
//
// В ЛР 2 адреса были строками прямо на экранах: router.push('/task/new'),
// router.push({ pathname: '/task/[id]', ... }). Если маршрут переименуют,
// пришлось бы искать все такие строки по проекту. Теперь правка будет одна.

import { router } from 'expo-router';

export const routes = {
  list: '/',
  newTask: '/task/new',
  settings: '/settings',
  deadlines: '/deadlines', // ЛР 8: собственная функция
  // Функции: принимают id и возвращают объект маршрута. В маршрут — только id.
  // as const — «это точное значение, не расширяй тип»: pathname будет типа
  // '/task/[id]', а не просто string. Так Expo Router проверит адрес по типам.
  taskDetails: (id: string) => ({ pathname: '/task/[id]', params: { id } }) as const,
  editTask: (id: string) => ({ pathname: '/task/edit/[id]', params: { id } }) as const,
} as const;

// Назад по истории, а если истории нет (экран открыт по прямой ссылке) — на список.
// В ЛР 2 эта логика жила внутри TaskNotFound.
export function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(routes.list);
  }
}
