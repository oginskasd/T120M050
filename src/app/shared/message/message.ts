import { Component, input } from '@angular/core';

@Component({
  selector: 'app-message',
  template: '<ng-content />',
  host: {
    class: 'block',
    '[class]': "type() === 'error' ? 'text-red-700' : 'text-green-700'",
    '[attr.role]': "type() === 'error' ? 'alert' : 'status'",
  },
})
export class Message {
  readonly type = input.required<'success' | 'error'>();
}
