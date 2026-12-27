import { Component, inject, output, signal, viewChild } from '@angular/core';
import { form, FormRoot, pattern, required } from '@angular/forms/signals';
import { Button } from '../../shared/button';
import { Dialog } from '../../shared/dialog/dialog';
import { errorMessage } from '../../shared/error-message';
import { Message } from '../../shared/message/message';
import { TextField } from '../../shared/text-field/text-field';
import { Project, ProjectDraft } from '../project';
import { ProjectStore } from '../project-store';

// Not maxLength: it also limits the input itself, so a long pasted text would be cut silently.
// (?=.*\S): at least one character is not a space.
const NAME = /^(?=.*\S).{3,60}$/;
const DESCRIPTION = /^[\s\S]{0,300}$/;

const EMPTY_DRAFT: ProjectDraft = { name: '', description: '' };

@Component({
  selector: 'app-project-form',
  imports: [Button, Dialog, FormRoot, Message, TextField],
  templateUrl: './project-form.html',
})
export class ProjectForm {
  readonly saved = output<void>();

  private readonly projectStore = inject(ProjectStore);
  private readonly dialog = viewChild.required(Dialog);

  // null: a new project
  protected readonly projectId = signal<string | null>(null);
  protected readonly saveError = signal<string | null>(null);

  protected readonly projectForm = form(
    signal(EMPTY_DRAFT),
    (path) => {
      required(path.name, { message: 'Įveskite pavadinimą' });
      pattern(path.name, NAME, { message: 'Pavadinimas turi būti 3–60 simbolių' });
      pattern(path.description, DESCRIPTION, {
        message: 'Aprašymas negali būti ilgesnis nei 300 simbolių',
      });
    },
    {
      submission: {
        action: async (field) => {
          this.saveError.set(null);
          const id = this.projectId();
          const draft = field().value();
          try {
            await (id ? this.projectStore.update(id, draft) : this.projectStore.add(draft));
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

  openNew(): void {
    this.open(null, EMPTY_DRAFT);
  }

  // The form edits a copy, so live changes of the project do not overwrite what the user types.
  openEdit({ id, ownerId, createdAt, ...draft }: Project): void {
    this.open(id, { ...EMPTY_DRAFT, ...draft });
  }

  protected close(): void {
    this.dialog().close();
  }

  private open(id: string | null, draft: ProjectDraft): void {
    this.projectId.set(id);
    this.saveError.set(null);
    this.projectForm().reset(draft);
    this.dialog().open();
  }
}
