import { Component, input, output, viewChild } from '@angular/core';
import { Button } from '../button';
import { Dialog } from '../dialog/dialog';
import { Message } from '../message/message';

@Component({
  selector: 'app-confirm-dialog',
  imports: [Button, Dialog, Message],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly message = input.required<string>();
  readonly busy = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly confirmed = output<void>();

  private readonly dialog = viewChild.required(Dialog);

  open(): void {
    this.dialog().open();
  }

  close(): void {
    this.dialog().close();
  }
}
