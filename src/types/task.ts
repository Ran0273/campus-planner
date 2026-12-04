export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  dueDate?: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'status'>;

export type UpdateTaskInput = Partial<CreateTaskInput> & {
  status?: TaskStatus;
};

export type TaskFormValues = Pick<Task, 'title' | 'subject' | 'priority'> & {
  dueDate: string;
};

export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

export type TaskStatusFilter = 'all' | TaskStatus;
export type TaskSortMode = 'newest' | 'priority';

export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}
