import AsyncStorage from '@react-native-async-storage/async-storage';

import { TaskFormValues, TaskPriority } from '../types/task';

export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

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
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isTaskFormValues(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveDraft(values: TaskFormValues): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
  } catch {
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
  }
}
