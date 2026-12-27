import { Component, inject } from '@angular/core';
import { CompanyForm } from './companies/company-form/company-form';
import { CompanyList } from './companies/company-list/company-list';
import { CompanyStore } from './companies/company-store';

@Component({
  selector: 'app-root',
  imports: [CompanyForm, CompanyList],
  templateUrl: './app.html',
})
export class App {
  protected readonly companyStore = inject(CompanyStore);
}
