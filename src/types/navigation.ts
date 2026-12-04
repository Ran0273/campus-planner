// Типы параметров маршрутов (целевая структура ЛР 3: types/navigation.ts).
//
// Параметры динамических маршрутов (файлы с [id] в имени).
// Используются так: useLocalSearchParams<TaskRouteParams>().
// В ЛР 2 тип писали прямо на экране: useLocalSearchParams<{ id: string }>().
// Теперь он описан один раз и общий для экранов деталей и редактирования.
//
// Expo Router передаёт параметры строками, поэтому id — строка.
// Здесь именно type, а не interface: type совместим с Record<string, string>,
// которого ожидает useLocalSearchParams.
export type TaskRouteParams = {
  id: string;
};
