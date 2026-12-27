export type TaskStatus = 'todo' | 'in_progress' | 'done';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Nauja',
  in_progress: 'Vykdoma',
  done: 'Atlikta',
};

export interface TaskDraft {
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  dueDate: string;
  assigneeId: string;
}

export interface Task extends TaskDraft {
  id: string;
  ownerId: string;
  createdAt: number;
}
