import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    fixture = TestBed.createComponent(Header);
    element = fixture.nativeElement;
  });

  it('shows guests only the app title', async () => {
    fixture.componentRef.setInput('userName', null);
    await fixture.whenStable();

    expect(element.textContent?.trim()).toBe('Projektų užduotys');
    expect(element.querySelector('nav')).toBeNull();
    expect(element.querySelector('button')).toBeNull();
  });

  it('shows the user name and asks to log out', async () => {
    const logout = vi.fn();
    fixture.componentInstance.logout.subscribe(logout);
    fixture.componentRef.setInput('userName', 'Ona Petrauskienė');
    await fixture.whenStable();

    expect(element.textContent).toContain('Ona Petrauskienė');

    element.querySelector('button')!.click();
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('marks the link of the open page', async () => {
    fixture.componentRef.setInput('userName', 'Ona Petrauskienė');
    await TestBed.inject(Router).navigateByUrl('/projects/project-01');
    await fixture.whenStable();

    const current = element.querySelectorAll('nav [aria-current="page"]');
    expect(Array.from(current).map((link) => link.textContent?.trim())).toEqual(['Projektai']);
  });
});
