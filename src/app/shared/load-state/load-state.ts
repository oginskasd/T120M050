import { Component, input, output } from '@angular/core';
import { Button } from '../button';
import { Message } from '../message/message';

@Component({
  selector: 'app-load-state',
  imports: [Button, Message],
  templateUrl: './load-state.html',
})
export class LoadState {
  readonly loading = input(false);
  readonly errorMessage = input<string | null>(null);
  // null: there is something to show
  readonly emptyText = input<string | null>(null);
  readonly retry = output<void>();
}
