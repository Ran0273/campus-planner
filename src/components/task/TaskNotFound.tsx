// Задачи с таким id нет: удалена или ссылка неверна. Приложение не падает.
//
// В ЛР 2 здесь были своя разметка, стили и логика «назад или на главный».
// Теперь это EmptyState из UI-кита + функция goBackOrHome из navigation/routes.ts.
// Из 60 строк осталось 10.

import { goBackOrHome } from '../../navigation/routes';
import EmptyState from '../ui/EmptyState';

export default function TaskNotFound() {
  return (
    <EmptyState
      icon="search-outline"
      title="Задача не найдена"
      description="Возможно, она была удалена или ссылка неверна."
      actionLabel="К списку задач"
      onAction={goBackOrHome}
    />
  );
}
