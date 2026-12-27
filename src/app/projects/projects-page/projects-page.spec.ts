import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaskStore } from '../../tasks/task-store';
import { UserStore } from '../../users/user-store';
import { Project } from '../project';
import { ProjectStore } from '../project-store';
import { ProjectsPage } from './projects-page';

const PROJECT: Project = {
  id: 'project-01',
  name: 'Bibliotekos svetainė',
  description: 'Nauja svetainė',
  ownerId: 'user-2',
  createdAt: 1,
};

describe('ProjectsPage', () => {
  async function render(projects: Project[]): Promise<HTMLElement> {
    const ready = { loading: signal(false), errorMessage: signal(null), reload: vi.fn() };
    const tasks = [
      { projectId: 'project-01' },
      { projectId: 'project-01' },
      { projectId: 'kitas' },
    ];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: TaskStore, useValue: { ...ready, tasks: signal(tasks) } },
        { provide: ProjectStore, useValue: { ...ready, projects: signal(projects) } },
        { provide: UserStore, useValue: { ...ready, nameOf: (id: string) => `Vardas ${id}` } },
      ],
    });
    const fixture = TestBed.createComponent(ProjectsPage);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('lists the projects with the owner name and the number of tasks', async () => {
    const element = await render([PROJECT]);

    const card = element.querySelector('app-project-card')!;
    expect(card.querySelector('a')?.getAttribute('href')).toBe('/projects/project-01');
    expect(card.textContent).toContain('Bibliotekos svetainė');
    expect(card.textContent).toContain('Nauja svetainė');
    expect(card.textContent).toContain('Vardas user-2');
    expect(card.textContent).toContain('Užduočių: 2');
  });

  it('shows a message when there are no projects', async () => {
    expect((await render([])).textContent).toContain('Projektų dar nėra');
  });
});
