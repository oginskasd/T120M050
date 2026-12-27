import { Component, inject, signal } from '@angular/core';
import { CompanyForm } from '../company-form/company-form';
import { CompanyList } from '../company-list/company-list';
import { CompanyStore } from '../company-store';

@Component({
  selector: 'app-companies-page',
  imports: [CompanyForm, CompanyList],
  templateUrl: './companies-page.html',
})
export class CompaniesPage {
  protected readonly companyStore = inject(CompanyStore);
  protected readonly saved = signal(false);
}
