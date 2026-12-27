import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadState } from './load-state';

@Component({
  imports: [LoadState],
  template: `
    <app-load-state
      [loading]="loading()"
      [errorMessage]="errorMessage()"
      [emptyText]="emptyText()"
      (retry)="retried()"
    >
      Turinys
    </app-load-state>
  `,
})
class TestHost {
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly emptyText = signal<string | null>(null);
  readonly retried = vi.fn();
}

describe('LoadState', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
  });

  async function getText(): Promise<string | undefined> {
    await fixture.whenStable();
    return fixture.nativeElement.textContent.trim();
  }

  it('shows the content when there is nothing else to say', async () => {
    expect(await getText()).toBe('Turinys');
  });

  it('shows only the loading text while loading', async () => {
    host.loading.set(true);
    host.emptyText.set('Nieko nėra');

    expect(await getText()).toBe('Kraunama…');
  });

  it('shows only the empty text when there is nothing to show', async () => {
    host.emptyText.set('Nieko nėra');

    expect(await getText()).toBe('Nieko nėra');
  });

  it('shows the reason of a failure and asks to retry', async () => {
    host.errorMessage.set('Trūksta teisių.');
    host.emptyText.set('Nieko nėra');

    const text = await getText();
    expect(text).toContain('Nepavyko užkrauti duomenų. Trūksta teisių.');
    expect(text).not.toContain('Nieko nėra');
    expect(text).not.toContain('Turinys');

    fixture.nativeElement.querySelector('button').click();
    expect(host.retried).toHaveBeenCalledTimes(1);
  });
});
