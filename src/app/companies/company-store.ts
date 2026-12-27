import {
  computed,
  EnvironmentInjector,
  inject,
  resource,
  runInInjectionContext,
  Service,
} from '@angular/core';
import { Database, get, push, ref } from '@angular/fire/database';
import { AuthStore } from '../auth/auth-store';
import { errorMessage } from '../shared/error-message';
import { withTimeout } from '../shared/with-timeout';
import { Company, CompanyDraft } from './company';

const COMPANIES_PATH = 'companies';

@Service()
export class CompanyStore {
  private readonly database = inject(Database);
  private readonly injector = inject(EnvironmentInjector);
  private readonly authStore = inject(AuthStore);

  // Without a user the params are undefined, so nothing is requested. A new user triggers a reload.
  private readonly companiesResource = resource({
    params: () => this.authStore.user()?.uid,
    loader: () => this.load(),
  });

  // Reading the value of a failed resource throws, so check it first.
  readonly companies = computed(() =>
    this.companiesResource.hasValue() ? this.companiesResource.value() : [],
  );
  readonly loading = this.companiesResource.isLoading;
  readonly errorMessage = computed(() => {
    const error = this.companiesResource.error();
    return error ? errorMessage(error) : null;
  });

  reload(): void {
    this.companiesResource.reload();
  }

  async add(draft: CompanyDraft): Promise<void> {
    await withTimeout(
      runInInjectionContext(this.injector, () => push(ref(this.database, COMPANIES_PATH), draft)),
    );
    this.reload();
  }

  private async load(): Promise<Company[]> {
    const snapshot = await withTimeout(
      runInInjectionContext(this.injector, () => get(ref(this.database, COMPANIES_PATH))),
    );
    const saved: Record<string, CompanyDraft> = snapshot.val() ?? {};

    // Firebase does not store empty lists, so a company without contacts comes back without the key.
    // Its keys sort by creation time, so reversing them puts the newest company first.
    return Object.entries(saved)
      .map(([id, company]) => ({ ...company, id, contacts: company.contacts ?? [] }))
      .reverse();
  }
}
