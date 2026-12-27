export type TaskStatus = 'todo' | 'in_progress' | 'done';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Nauja',
  in_progress: 'Vykdoma',
  done: 'Atlikta',
};

export const TASK_STATUS_OPTIONS = Object.entries(TASK_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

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

// A task together with the names of its related records, ready to be shown in a list.
export interface TaskListItem extends Task {
  projectName: string;
  assigneeName: string;
}
