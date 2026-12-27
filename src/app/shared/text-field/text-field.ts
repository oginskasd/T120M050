import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-text-field',
  imports: [FormField],
  templateUrl: './text-field.html',
  host: { class: 'block' },
})
export class TextField {
  readonly field = input.required<FieldTree<string>>();
  readonly label = input.required<string>();
  readonly type = input<'text' | 'email' | 'password' | 'date'>('text');
  readonly multiline = input(false);
  readonly placeholder = input('');

  protected readonly errorMessage = computed(() => {
    const state = this.field()();
    const error = state.touched() ? state.errors()[0] : undefined;
    // The error of a half-typed date comes without a message.
    return error && (error.message ?? 'Neteisinga data');
  });

  // The browser sends no input event for a half-typed date, so the form would take it as empty.
  protected recheckDate(event: Event): void {
    if (this.type() === 'date') {
      event.target?.dispatchEvent(new Event('input'));
    }
  }
}
