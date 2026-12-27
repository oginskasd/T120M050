import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Company } from '../company';
import { CompanyList } from './company-list';

const COMPANY: Company = {
  id: '1',
  name: 'Baltic Soft',
  code: '304567891',
  vatCode: '',
  address: '',
  email: 'info@example.com',
  phone: '',
  contacts: [{ firstName: 'Jonas', lastName: 'Jonaitis', position: 'Vadovas', phone: '' }],
};

describe('CompanyList', () => {
  let fixture: ComponentFixture<CompanyList>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanyList);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('companies', []);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('errorMessage', null);
  });

  it('shows only the loading text while loading', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    expect(element.textContent?.trim()).toBe('Kraunama…');
  });

  it('shows the reason and asks to retry when loading failed', async () => {
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);
    fixture.componentRef.setInput('errorMessage', 'Trūksta teisių.');
    await fixture.whenStable();

    expect(element.textContent).toContain('Nepavyko užkrauti įmonių. Trūksta teisių.');
    expect(element.textContent).not.toContain('Įmonių dar nėra');

    element.querySelector('button')!.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('shows a message when there are no companies', async () => {
    await fixture.whenStable();

    expect(element.textContent?.trim()).toBe('Įmonių dar nėra');
  });

  it('shows each company with its contacts and skips empty values', async () => {
    fixture.componentRef.setInput('companies', [COMPANY, { ...COMPANY, id: '2', name: 'Kita' }]);
    await fixture.whenStable();

    const rows = element.querySelectorAll(':scope > ul > li');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Baltic Soft');
    expect(rows[0].textContent).toContain('304567891');
    expect(rows[0].textContent).toContain('info@example.com');
    expect(rows[0].textContent).toContain('Jonas Jonaitis');
    expect(rows[0].textContent).toContain('Vadovas');
    expect(rows[0].textContent).not.toContain('PVM');
    expect(rows[1].textContent).toContain('Kita');
  });
});
