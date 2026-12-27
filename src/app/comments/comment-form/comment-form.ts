import { Component, inject, input, signal } from '@angular/core';
import { form, FormRoot, pattern, required } from '@angular/forms/signals';
import { Button } from '../../shared/button';
import { errorMessage } from '../../shared/error-message';
import { Message } from '../../shared/message/message';
import { TextField } from '../../shared/text-field/text-field';
import { CommentStore } from '../comment-store';

const EMPTY_DRAFT = { text: '' };

@Component({
  selector: 'app-comment-form',
  imports: [Button, FormRoot, Message, TextField],
  templateUrl: './comment-form.html',
})
export class CommentForm {
  readonly taskId = input.required<string>();

  private readonly commentStore = inject(CommentStore);

  protected readonly saveError = signal<string | null>(null);

  protected readonly commentForm = form(
    signal(EMPTY_DRAFT),
    (path) => {
      required(path.text, { message: 'Įveskite komentarą' });
      pattern(path.text, /\S/, { message: 'Įveskite komentarą' });
      pattern(path.text, /^[\s\S]{0,500}$/, {
        message: 'Komentaras negali būti ilgesnis nei 500 simbolių',
      });
    },
    {
      submission: {
        action: async (field) => {
          this.saveError.set(null);
          try {
            await this.commentStore.add(this.taskId(), field().value().text);
            field().reset(EMPTY_DRAFT);
          } catch (error) {
            this.saveError.set(errorMessage(error));
          }
        },
        onInvalid: () => this.saveError.set(null),
      },
    },
  );
}
