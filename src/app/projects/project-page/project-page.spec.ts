import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Task } from '../../tasks/task';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { Project } from '../project';
import { ProjectStore } from '../project-store';
import { ProjectPage } from './project-page';

const PROJECT: Project = {
  id: 'project-01',
  name: 'Bibliotekos svetainė',
  description: 'Nauja svetainė',
  ownerId: 'user-2',
  createdAt: 1,
};
const TASK: Task = {
  id: 'task-01',
  title: 'Sukurti formą',
  description: 'Su paieška',
  projectId: 'project-01',
  status: 'in_progress',
  dueDate: '',
  assigneeId: 'user-1',
  ownerId: 'user-2',
  createdAt: Date.UTC(2026, 11, 4, 12),
};

describe('ProjectPage', () => {
  let fixture: ComponentFixture<ProjectPage>;
  let element: HTMLElement;
  const tasks = signal<Task[]>([]);

  beforeEach(async () => {
    tasks.set([TASK, { ...TASK, id: 'task-02', title: 'Kito projekto', projectId: 'project-02' }]);
    const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };
    const byId = (id: string) => (id === PROJECT.id ? PROJECT : undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: TaskStore, useValue: { ...ready, tasks } },
        { provide: ProjectStore, useValue: { ...ready, byId, nameOf: () => PROJECT.name } },
        { provide: UserStore, useValue: { ...ready, nameOf: (id: string) => `Vardas ${id}` } },
      ],
    });
    fixture = TestBed.createComponent(ProjectPage);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('id', 'project-01');
    await fixture.whenStable();
  });

  it('shows the project with only its own tasks', () => {
    expect(element.querySelector('h1')?.textContent).toBe('Bibliotekos svetainė');
    expect(element.textContent).toContain('Nauja svetainė');
    expect(element.textContent).toContain('Vardas user-2');
    expect(element.querySelectorAll('app-task-card').length).toBe(1);
    expect(element.textContent).toContain('Sukurti formą');
    expect(element.textContent).not.toContain('Kito projekto');
  });

  it('shows a message when the project has no tasks', async () => {
    tasks.set([]);
    await fixture.whenStable();

    expect(element.querySelector('h1')?.textContent).toBe('Bibliotekos svetainė');
    expect(element.textContent).toContain('Šiame projekte užduočių dar nėra');
  });

  it('says that the project was not found', async () => {
    fixture.componentRef.setInput('id', 'nera');
    await fixture.whenStable();

    expect(element.textContent).toContain('Projektas nerastas');
    expect(element.textContent).not.toContain('užduočių dar nėra');
    expect(element.querySelector('a[href="/projects"]')).not.toBeNull();
  });
});
