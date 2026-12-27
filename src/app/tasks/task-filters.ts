import { Task, TaskStatus } from './task';

export interface TaskFilters {
  search: string;
  projectId: string;
  status: TaskStatus | '';
  show: 'all' | 'created' | 'assigned';
  sort: 'newest' | 'dueDate';
}

// An empty project or status means all of them.
export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  projectId: '',
  status: '',
  show: 'all',
  sort: 'newest',
};

// Sorts after every real date.
const NO_DUE_DATE = '9999';

export function filterTasks<T extends Task>(tasks: T[], filters: TaskFilters, uid?: string): T[] {
  const search = filters.search.trim().toLowerCase();

  return tasks
    .filter(
      (task) =>
        task.title.toLowerCase().includes(search) &&
        (!filters.projectId || task.projectId === filters.projectId) &&
        (!filters.status || task.status === filters.status) &&
        (filters.show !== 'created' || task.ownerId === uid) &&
        (filters.show !== 'assigned' || task.assigneeId === uid),
    )
    .sort((a, b) => {
      const byDueDate = (a.dueDate || NO_DUE_DATE).localeCompare(b.dueDate || NO_DUE_DATE);
      return (filters.sort === 'dueDate' && byDueDate) || b.createdAt - a.createdAt;
    });
}
