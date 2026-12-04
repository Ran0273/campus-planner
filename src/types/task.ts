export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  subject: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface TaskListParams {
  status?: TaskStatus;
  q?: string;
}

export interface TaskListResponse {
  items: Task[];
}

export interface TaskResponse {
  item: Task;
}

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
