import { EnvironmentInjector, inject, runInInjectionContext, Service } from '@angular/core';
import { Database, push, ref, remove, serverTimestamp } from '@angular/fire/database';
import { Observable } from 'rxjs';
import { AuthStore } from '../auth/auth-store';
import { liveList } from '../shared/live-list';
import { withTimeout } from '../shared/with-timeout';
import { TaskComment } from './task-comment';

@Service()
export class CommentStore {
  private readonly database = inject(Database);
  private readonly injector = inject(EnvironmentInjector);
  private readonly authStore = inject(AuthStore);

  list(taskId: string): Observable<TaskComment[]> {
    return liveList<TaskComment>(this.injector, `comments/${taskId}`);
  }

  add(taskId: string, text: string): Promise<void> {
    const authorId = this.authStore.user()?.uid;
    return this.write(() =>
      push(ref(this.database, `comments/${taskId}`), {
        text,
        authorId,
        createdAt: serverTimestamp(),
      }),
    );
  }

  remove(taskId: string, commentId: string): Promise<void> {
    return this.write(() => remove(ref(this.database, `comments/${taskId}/${commentId}`)));
  }

  private async write(action: () => PromiseLike<unknown>): Promise<void> {
    await withTimeout(runInInjectionContext(this.injector, action));
  }
}
