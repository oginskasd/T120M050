import { Component, computed, inject, output, signal, viewChild } from '@angular/core';
import { form, FormRoot, pattern, required } from '@angular/forms/signals';
import { ProjectStore } from '../../projects/project-store';
import { Button } from '../../shared/button';
import { Dialog } from '../../shared/dialog/dialog';
import { errorMessage } from '../../shared/error-message';
import { Message } from '../../shared/message/message';
import { SelectField } from '../../shared/select-field/select-field';
import { TextField } from '../../shared/text-field/text-field';
import { UserStore } from '../../users/user-store';
import { Task, TASK_STATUS_OPTIONS, TaskDraft } from '../task';
import { TaskStore } from '../task-store';

// Not maxLength: it also limits the input itself, so a long pasted text would be cut silently.
// (?=.*\S): at least one character is not a space.
const TITLE = /^(?=.*\S).{3,80}$/;
const DESCRIPTION = /^[\s\S]{0,500}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const EMPTY_DRAFT: TaskDraft = {
  title: '',
  description: '',
  projectId: '',
  status: 'todo',
  dueDate: '',
  assigneeId: '',
};

@Component({
  selector: 'app-task-form',
  imports: [Button, Dialog, FormRoot, Message, SelectField, TextField],
  templateUrl: './task-form.html',
})
export class TaskForm {
  readonly saved = output<void>();

  private readonly taskStore = inject(TaskStore);
  private readonly projectStore = inject(ProjectStore);
  private readonly userStore = inject(UserStore);
  private readonly dialog = viewChild.required(Dialog);

  // null: a new task
  protected readonly taskId = signal<string | null>(null);
  protected readonly saveError = signal<string | null>(null);

  protected readonly statusOptions = TASK_STATUS_OPTIONS;
  protected readonly projectOptions = computed(() => [
    { value: '', label: 'Pasirinkite projektą' },
    ...this.projectStore.projects().map(({ id, name }) => ({ value: id, label: name })),
  ]);
  protected readonly assigneeOptions = computed(() => [
    { value: '', label: 'Nepriskirta' },
    ...this.userStore.users().map(({ id, name }) => ({ value: id, label: name })),
  ]);

  protected readonly taskForm = form(
    signal(EMPTY_DRAFT),
    (path) => {
      required(path.title, { message: 'Įveskite pavadinimą' });
      pattern(path.title, TITLE, { message: 'Pavadinimas turi būti 3–80 simbolių' });
      pattern(path.description, DESCRIPTION, {
        message: 'Aprašymas negali būti ilgesnis nei 500 simbolių',
      });
      required(path.projectId, { message: 'Pasirinkite projektą' });
      pattern(path.dueDate, DATE, { message: 'Neteisinga data' });
    },
    {
      submission: {
        action: async (field) => {
          this.saveError.set(null);
          const id = this.taskId();
          const draft = field().value();
          try {
            await (id ? this.taskStore.update(id, draft) : this.taskStore.add(draft));
            this.close();
            this.saved.emit();
          } catch (error) {
            this.saveError.set(errorMessage(error));
          }
        },
        onInvalid: () => this.saveError.set(null),
      },
    },
  );

  openNew(projectId = ''): void {
    this.open(null, { ...EMPTY_DRAFT, projectId });
  }

  // The form edits a copy, so live changes of the task do not overwrite what the user types.
  openEdit({ id, ownerId, createdAt, ...draft }: Task): void {
    this.open(id, { ...EMPTY_DRAFT, ...draft });
  }

  protected close(): void {
    this.dialog().close();
  }

  private open(id: string | null, draft: TaskDraft): void {
    this.taskId.set(id);
    this.saveError.set(null);
    this.taskForm().reset(draft);
    this.dialog().open();
  }
}
