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
