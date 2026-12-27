import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthStore } from '../../auth/auth-store';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { errorMessage } from '../../shared/error-message';
import { LoadState } from '../../shared/load-state/load-state';
import { UserStore } from '../../users/user-store';
import { CommentForm } from '../comment-form/comment-form';
import { CommentItem } from '../comment-item/comment-item';
import { CommentStore } from '../comment-store';

@Component({
  selector: 'app-comment-list',
  imports: [CommentForm, CommentItem, ConfirmDialog, LoadState],
  templateUrl: './comment-list.html',
})
export class CommentList {
  readonly taskId = input.required<string>();

  private readonly authStore = inject(AuthStore);
  private readonly userStore = inject(UserStore);
  private readonly commentStore = inject(CommentStore);
  private readonly confirmDialog = viewChild.required(ConfirmDialog);

  protected readonly commentsResource = rxResource({
    params: () => (this.authStore.user() ? this.taskId() : undefined),
    stream: ({ params: taskId }) => this.commentStore.list(taskId),
  });

  // Oldest first.
  protected readonly items = computed(() => {
    const comments = this.commentsResource.hasValue() ? this.commentsResource.value() : [];
    return [...comments]
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((comment) => ({
        comment,
        authorName: this.userStore.nameOf(comment.authorId),
        canDelete: comment.authorId === this.authStore.user()?.uid,
      }));
  });
  protected readonly errorMessage = computed(() => {
    const error = this.commentsResource.error();
    return error ? errorMessage(error) : null;
  });

  private readonly commentToDelete = signal<string | null>(null);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal<string | null>(null);

  protected askToDelete(commentId: string): void {
    this.commentToDelete.set(commentId);
    this.deleteError.set(null);
    this.confirmDialog().open();
  }

  protected async remove(): Promise<void> {
    const commentId = this.commentToDelete();
    if (!commentId) {
      return;
    }

    this.deleteError.set(null);
    this.deleting.set(true);
    try {
      await this.commentStore.remove(this.taskId(), commentId);
      this.confirmDialog().close();
    } catch (error) {
      this.deleteError.set(errorMessage(error));
    } finally {
      this.deleting.set(false);
    }
  }
}
