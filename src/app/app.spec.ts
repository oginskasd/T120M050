import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('shows the page heading and the company form', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toBe('Mini CRM');
    expect(element.querySelector('app-company-form')).not.toBeNull();
  });
});
