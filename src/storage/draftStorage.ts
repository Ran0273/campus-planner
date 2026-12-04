// Черновик формы создания задачи в AsyncStorage (доп. задание ЛР 2).
//
// Что изменилось в ЛР 3: в форме появилось поле срока (dueDate). Черновик,
// сохранённый старой версией приложения, этого поля не имеет. Поэтому вместо
// простой проверки (type guard) — функция parseDraft, которая проверяет данные
// и сама собирает правильный объект, подставляя '' вместо отсутствующего срока.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { TaskFormValues, TaskPriority } from '../types/task';

export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

// Данные из хранилища — «чужие» данные: перед использованием проверяем их форму.
// Возвращает готовые значения формы или null, если данные негодные.
function parseDraft(value: unknown): TaskFormValues | null {
  if (typeof value !== 'object' || value === null) return null;
  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.title !== 'string' ||
    typeof candidate.subject !== 'string' ||
    !PRIORITIES.includes(candidate.priority as TaskPriority)
  ) {
    return null;
  }
  return {
    title: candidate.title,
    subject: candidate.subject,
    priority: candidate.priority as TaskPriority,
    dueDate: typeof candidate.dueDate === 'string' ? candidate.dueDate : '', // старый черновик — без срока
  };
}

export async function loadDraft(): Promise<TaskFormValues | null> {
  try {
    const raw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? parseDraft(JSON.parse(raw)) : null;
  } catch {
    return null; // в том числе испорченный JSON
  }
}

export async function saveDraft(values: TaskFormValues): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Черновик — необязательная функция, ошибку записи можно проигнорировать.
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // См. комментарий выше.
  }
}
