import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { applyEach, email, form, FormRoot, pattern, required } from '@angular/forms/signals';
import { errorMessage } from '../../shared/error-message';
import { TextField } from '../../shared/text-field/text-field';
import { CompanyDraft, ContactDraft } from '../company';
import { CompanyStore } from '../company-store';

// Not maxLength: it also limits the input itself, so a long pasted name would be cut silently.
const NAME = /^.{2,30}$/;
const DIGITS = /^\d+$/;
const VAT_CODE = /^(LT)?\d+$/;
const PHONE = /^\+\d{9,11}$/;

const PHONE_MESSAGE = 'Formatas: +37065312345 (10–12 simbolių)';

const EMPTY_CONTACT: ContactDraft = { firstName: '', lastName: '', position: '', phone: '' };

const EMPTY_DRAFT: CompanyDraft = {
  name: '',
  code: '',
  vatCode: '',
  address: '',
  email: '',
  phone: '',
  contacts: [],
};

@Component({
  selector: 'app-company-form',
  imports: [FormRoot, TextField],
  templateUrl: './company-form.html',
})
export class CompanyForm {
  readonly saved = output<void>();

  private readonly companyStore = inject(CompanyStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  private readonly draft = signal<CompanyDraft>(EMPTY_DRAFT);

  protected readonly saveError = signal<string | null>(null);

  protected readonly companyForm = form(
    this.draft,
    (path) => {
      required(path.name, { message: 'Įveskite įmonės pavadinimą' });
      pattern(path.name, NAME, { message: 'Pavadinimas turi būti 2–30 simbolių' });

      pattern(path.code, DIGITS, { message: 'Įmonės kodą sudaro tik skaičiai' });
      pattern(path.vatCode, VAT_CODE, { message: 'PVM kodas: tik skaičiai arba LT ir skaičiai' });

      required(path.email, { message: 'Įveskite el. pašto adresą' });
      email(path.email, { message: 'Neteisingas el. pašto adresas' });

      pattern(path.phone, PHONE, { message: PHONE_MESSAGE });

      applyEach(path.contacts, (contact) => {
        required(contact.firstName, { message: 'Įveskite vardą' });
        required(contact.lastName, { message: 'Įveskite pavardę' });
        pattern(contact.phone, PHONE, { message: PHONE_MESSAGE });
      });
    },
    {
      submission: {
        action: async (field) => {
          this.saveError.set(null);
          try {
            await this.companyStore.add(field().value());
            field().reset(EMPTY_DRAFT);
            this.close();
            this.saved.emit();
          } catch (error) {
            this.saveError.set(errorMessage(error));
          }
        },
        onInvalid: () => this.saveError.set(null),
      },
    },
  );

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected addContact(): void {
    this.draft.update((draft) => ({
      ...draft,
      contacts: [...draft.contacts, { ...EMPTY_CONTACT }],
    }));
  }

  protected removeContact(index: number): void {
    this.draft.update((draft) => ({
      ...draft,
      contacts: draft.contacts.filter((_, contactIndex) => contactIndex !== index),
    }));
  }
}
