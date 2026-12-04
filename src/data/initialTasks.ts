import { Task } from '../types/task';

// Стартовые задачи, чтобы список не был пустым при первом запуске.
// В ЛР 1 этот массив лежал в App.tsx. Теперь его берёт контекст задач
// (src/context/TasksContext.tsx), а экраны о нём ничего не знают.
export const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Подготовить отчёт по ЛР 1', subject: 'Лабораторный практикум', priority: 'high', isCompleted: false },
  { id: '2', title: 'Прочитать главу про индексы', subject: 'Распределённые базы данных', priority: 'medium', isCompleted: true },
  { id: '3', title: 'Решить задачи по сетям Петри', subject: 'Теория вычислительных процессов', priority: 'low', isCompleted: false },
  { id: '4', title: 'Собрать требования к ВКР', subject: 'Дипломное проектирование', priority: 'high', isCompleted: false },
  { id: '5', title: 'Повторить модель OSI', subject: 'Сетевые технологии', priority: 'medium', isCompleted: true },
];
