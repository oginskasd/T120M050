import { Component, input, output } from '@angular/core';
import { Company } from '../company';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.html',
})
export class CompanyList {
  readonly companies = input.required<Company[]>();
  readonly loading = input.required<boolean>();
  readonly errorMessage = input.required<string | null>();
  readonly retry = output<void>();
}
