import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyStore } from '../company-store';
import { CompanyForm } from './company-form';

// jsdom does not support showModal() and close() yet.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

describe('CompanyForm', () => {
  let fixture: ComponentFixture<CompanyForm>;
  let element: HTMLElement;
  let dialog: HTMLDialogElement;
  const add = vi.fn<CompanyStore['add']>();
  const saved = vi.fn();

  beforeEach(async () => {
    add.mockReset().mockResolvedValue();
    saved.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: CompanyStore, useValue: { add } }],
    });
    fixture = TestBed.createComponent(CompanyForm);
    element = fixture.nativeElement;
    await fixture.whenStable();
    fixture.componentInstance.saved.subscribe(saved);
    fixture.componentInstance.open();
    dialog = element.querySelector('dialog')!;
  });

  function getInput(label: string): HTMLInputElement {
    const labels = Array.from(element.querySelectorAll('label'));
    const match = labels.find((item) => item.textContent?.trim() === label);
    if (!match) {
      throw new Error(`No field labelled "${label}"`);
    }
    return match.querySelector('input')!;
  }

  function enterValue(label: string, value: string): void {
    const input = getInput(label);
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function clickButton(text: string): Promise<void> {
    const buttons = Array.from(element.querySelectorAll('button'));
    const match = buttons.find((item) => item.textContent?.trim() === text);
    if (!match) {
      throw new Error(`No button "${text}"`);
    }
    match.click();
    await fixture.whenStable();
  }

  function submit(): Promise<void> {
    return clickButton('Registruoti įmonę');
  }

  function getErrors(): (string | undefined)[] {
    const alerts = Array.from(element.querySelectorAll('[role="alert"]'));
    return alerts.map((item) => item.textContent?.trim());
  }

  function fillRequiredFields(): void {
    enterValue('Įmonės pavadinimas', 'Baltic Soft');
    enterValue('El. pašto adresas', 'info@example.com');
  }

  it('saves the company with its contacts, clears the form and closes when submitted', async () => {
    fillRequiredFields();
    enterValue('Įmonės kodas', '304567891');
    enterValue('PVM registracijos kodas', 'LT123456789');
    enterValue('Adresas', 'Herkaus Manto g. 84, Klaipėda');
    enterValue('Telefonas', '+37065312345');
    await clickButton('Pridėti kontaktą');
    enterValue('Vardas', 'Jonas');
    enterValue('Pavardė', 'Jonaitis');
    enterValue('Pareigos', 'Vadovas');
    enterValue('Telefono numeris', '+370653123');
    await submit();

    expect(add).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledWith({
      name: 'Baltic Soft',
      code: '304567891',
      vatCode: 'LT123456789',
      address: 'Herkaus Manto g. 84, Klaipėda',
      email: 'info@example.com',
      phone: '+37065312345',
      contacts: [
        // Signal Forms adds an internal tracking symbol to list items, so match only the data.
        expect.objectContaining({
          firstName: 'Jonas',
          lastName: 'Jonaitis',
          position: 'Vadovas',
          phone: '+370653123',
        }),
      ],
    });
    expect(Array.from(element.querySelectorAll('input')).map((input) => input.value)).toEqual(
      Array(6).fill(''),
    );
    expect(getErrors()).toEqual([]);
    expect(saved).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  it('shows the reason, keeps the values and stays open when saving fails', async () => {
    add.mockRejectedValue(new Error('Permission denied'));
    fillRequiredFields();
    await submit();

    expect(getErrors()).toEqual([
      'Nepavyko išsaugoti įmonės. Trūksta teisių šiam veiksmui atlikti.',
    ]);
    expect(saved).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(getInput('Įmonės pavadinimas').value).toBe('Baltic Soft');
  });

  it('locks the form while saving, so later edits are not lost', async () => {
    let finishSaving = () => {};
    add.mockReturnValue(new Promise((resolve) => (finishSaving = resolve)));
    fillRequiredFields();
    await submit();

    const button = element.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(button.disabled).toBe(true);
    expect(button.textContent?.trim()).toBe('Saugoma…');
    expect(getInput('Adresas').matches(':disabled')).toBe(true);
    expect(dialog.getAttribute('closedby')).toBe('none');

    finishSaving();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(getInput('Adresas').matches(':disabled')).toBe(false);
  });

  it('keeps the values when closed without saving', async () => {
    fillRequiredFields();
    await clickButton('Uždaryti');

    expect(dialog.open).toBe(false);
    expect(add).not.toHaveBeenCalled();
    expect(getInput('Įmonės pavadinimas').value).toBe('Baltic Soft');
  });

  it('accepts empty optional fields', async () => {
    fillRequiredFields();
    await submit();

    expect(add).toHaveBeenCalledWith({
      name: 'Baltic Soft',
      code: '',
      vatCode: '',
      address: '',
      email: 'info@example.com',
      phone: '',
      contacts: [],
    });
  });

  it('shows errors and does not save when required fields are empty', async () => {
    await submit();

    expect(add).not.toHaveBeenCalled();
    expect(getErrors()).toEqual(['Įveskite įmonės pavadinimą', 'Įveskite el. pašto adresą']);
  });

  it('shows an error only after the field is touched', async () => {
    enterValue('Įmonės kodas', '12a');
    await fixture.whenStable();
    expect(getErrors()).toEqual([]);

    getInput('Įmonės kodas').dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(getErrors()).toEqual(['Įmonės kodą sudaro tik skaičiai']);
  });

  it.each([
    ['Įmonės pavadinimas', 'AB'],
    ['Įmonės pavadinimas', 'A'.repeat(30)],
    ['Įmonės kodas', '304567891'],
    ['PVM registracijos kodas', '123456789'],
    ['PVM registracijos kodas', 'LT123456789'],
    ['El. pašto adresas', 'jonas@example.com'],
    ['Telefonas', '+370653123'],
    ['Telefonas', '+37065312345'],
  ])('accepts %s "%s"', async (label, value) => {
    fillRequiredFields();
    enterValue(label, value);
    await submit();

    expect(add).toHaveBeenCalledTimes(1);
  });

  const nameError = 'Pavadinimas turi būti 2–30 simbolių';
  const vatCodeError = 'PVM kodas: tik skaičiai arba LT ir skaičiai';
  const phoneError = 'Formatas: +37065312345 (10–12 simbolių)';

  it.each([
    ['Įmonės pavadinimas', 'A', nameError],
    ['Įmonės pavadinimas', 'A'.repeat(31), nameError],
    ['Įmonės kodas', '12a', 'Įmonės kodą sudaro tik skaičiai'],
    ['PVM registracijos kodas', 'LT', vatCodeError],
    ['PVM registracijos kodas', 'lt123', vatCodeError],
    ['PVM registracijos kodas', '123LT', vatCodeError],
    ['El. pašto adresas', 'abc', 'Neteisingas el. pašto adresas'],
    ['Telefonas', '37065312345', phoneError],
    ['Telefonas', '+3706531', phoneError],
    ['Telefonas', '+370653123456', phoneError],
    ['Telefonas', '+3706531234a', phoneError],
  ])('rejects %s "%s"', async (label, value, message) => {
    fillRequiredFields();
    enterValue(label, value);
    await submit();

    expect(add).not.toHaveBeenCalled();
    expect(getErrors()).toEqual([message]);
  });

  it('does not cut a name that is too long, so its error can be shown', () => {
    expect(getInput('Įmonės pavadinimas').hasAttribute('maxlength')).toBe(false);
  });

  it('validates every contact', async () => {
    fillRequiredFields();
    await clickButton('Pridėti kontaktą');
    enterValue('Telefono numeris', '123');
    await submit();

    expect(add).not.toHaveBeenCalled();
    expect(getErrors()).toEqual(['Įveskite vardą', 'Įveskite pavardę', phoneError]);
  });

  it('removes only the chosen contact', async () => {
    await clickButton('Pridėti kontaktą');
    enterValue('Vardas', 'Jonas');
    await clickButton('Pridėti kontaktą');
    expect(element.querySelectorAll('fieldset fieldset').length).toBe(2);

    await clickButton('Pašalinti');

    expect(element.querySelectorAll('fieldset fieldset').length).toBe(1);
    expect(getInput('Vardas').value).toBe('');
  });
});
