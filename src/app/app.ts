import { Component } from '@angular/core';
import { CompanyForm } from './companies/company-form/company-form';

@Component({
  selector: 'app-root',
  imports: [CompanyForm],
  templateUrl: './app.html',
})
export class App {}
