import AsyncStorage from '@react-native-async-storage/async-storage';

import { TaskFormValues, TaskPriority } from '../types/task';

export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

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
    dueDate: typeof candidate.dueDate === 'string' ? candidate.dueDate : '',
  };
}

export async function loadDraft(): Promise<TaskFormValues | null> {
  try {
    const raw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? parseDraft(JSON.parse(raw)) : null;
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
