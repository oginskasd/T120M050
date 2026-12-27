import { Task } from './task';
import { DEFAULT_FILTERS, filterTasks, TaskFilters } from './task-filters';

function task(id: string, createdAt: number, fields: Partial<Task>): Task {
  return {
    title: 'Užduotis',
    description: '',
    projectId: 'project-01',
    status: 'todo',
    dueDate: '',
    assigneeId: '',
    ownerId: 'user-2',
    ...fields,
    id,
    createdAt,
  };
}

const TASKS = [
  task('a', 1, { title: 'Sukurti FORMĄ', status: 'done', dueDate: '2027-02-01' }),
  task('b', 2, { title: 'Aprašyti', projectId: 'project-02', ownerId: 'user-1' }),
  task('c', 3, { title: 'Forma ir sąrašas', assigneeId: 'user-1', dueDate: '2027-01-15' }),
  task('d', 4, { title: 'Išbandyti', ownerId: 'user-1', status: 'in_progress' }),
];

describe('filterTasks', () => {
  function getIds(filters: Partial<TaskFilters>, uid?: string): string {
    return filterTasks(TASKS, { ...DEFAULT_FILTERS, ...filters }, uid)
      .map((item) => item.id)
      .join('');
  }

  it.each<[string, Partial<TaskFilters>, string]>([
    ['shows everything, newest first', {}, 'dcba'],
    ['finds a part of the title in any letter case', { search: 'form' }, 'ca'],
    ['matches Lithuanian letters in any case', { search: ' FORMĄ ' }, 'a'],
    ['filters by project', { projectId: 'project-02' }, 'b'],
    ['filters by status', { status: 'in_progress' }, 'd'],
    ['shows tasks created by the user', { show: 'created' }, 'db'],
    ['shows tasks assigned to the user', { show: 'assigned' }, 'c'],
    ['puts the nearest due date first and no due date last', { sort: 'dueDate' }, 'cadb'],
    ['combines the filters', { show: 'created', projectId: 'project-01' }, 'd'],
    ['sorts what is left', { search: 'form', sort: 'dueDate' }, 'ca'],
    ['finds nothing when one filter does not match', { search: 'form', status: 'in_progress' }, ''],
  ])('%s', (_, filters, ids) => {
    expect(getIds(filters, 'user-1')).toBe(ids);
  });

  it('does not take unassigned tasks for own ones when nobody is signed in', () => {
    expect(getIds({ show: 'assigned' })).toBe('');
  });

  it('does not change the given list', () => {
    const before = [...TASKS];
    getIds({ sort: 'dueDate' });
    expect(TASKS).toEqual(before);
  });
});
