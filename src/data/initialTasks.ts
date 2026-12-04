import { Task } from '../types/task';

// Стартовые задачи, чтобы список не был пустым при первом запуске.
// В ЛР 3 модель расширилась: status вместо isCompleted, createdAt и dueDate.
// Задача 3 специально просрочена (срок прошёл, статус «активна»), чтобы было
// видно подсветку просрочки.
export const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Подготовить отчёт по ЛР 3',
    subject: 'Лабораторный практикум',
    priority: 'high',
    status: 'active',
    createdAt: '2026-11-07T09:00:00.000Z',
    dueDate: '2026-12-20',
  },
  {
    id: '2',
    title: 'Прочитать главу про индексы',
    subject: 'Распределённые базы данных',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-11-06T09:00:00.000Z',
  },
  {
    id: '3',
    title: 'Решить задачи по сетям Петри',
    subject: 'Теория вычислительных процессов',
    priority: 'low',
    status: 'active',
    createdAt: '2026-11-05T09:00:00.000Z',
    dueDate: '2026-11-03',
  },
  {
    id: '4',
    title: 'Собрать требования к ВКР',
    subject: 'Дипломное проектирование',
    priority: 'high',
    status: 'active',
    createdAt: '2026-11-04T09:00:00.000Z',
  },
  {
    id: '5',
    title: 'Повторить модель OSI',
    subject: 'Сетевые технологии',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-11-03T09:00:00.000Z',
    dueDate: '2026-11-10',
  },
];
