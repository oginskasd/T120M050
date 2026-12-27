import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <h1 class="min-w-0 text-2xl font-bold wrap-break-word">{{ heading() }}</h1>
    <div class="flex flex-wrap gap-3">
      <ng-content />
    </div>
  `,
  host: { class: 'mb-6 flex flex-wrap items-center justify-between gap-4' },
})
export class PageHeader {
  readonly heading = input.required<string>();
}
