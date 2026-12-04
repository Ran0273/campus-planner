// Черновик формы создания задачи в AsyncStorage (дополнительное задание ЛР 2).
//
// AsyncStorage хранит только строки, поэтому объект перед записью превращаем
// в строку JSON (JSON.stringify), а после чтения — обратно в объект (JSON.parse).

import AsyncStorage from '@react-native-async-storage/async-storage';

import { TaskFormValues, TaskPriority } from '../types/task';

export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

// Данные из хранилища — «чужие»: их могла записать старая версия приложения,
// или они могли повредиться. Поэтому перед использованием проверяем форму объекта.
// unknown — «тип неизвестен»: TypeScript не даст обратиться к полям, пока не проверим.
function isTaskFormValues(value: unknown): value is TaskFormValues {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.subject === 'string' &&
    PRIORITIES.includes(candidate.priority as TaskPriority)
  );
}

export async function loadDraft(): Promise<TaskFormValues | null> {
  try {
    const raw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null; // черновика нет
    const parsed: unknown = JSON.parse(raw); // может бросить ошибку на испорченной строке → catch
    return isTaskFormValues(parsed) ? parsed : null;
  } catch {
    return null;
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
