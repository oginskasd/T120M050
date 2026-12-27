export interface ContactDraft {
  firstName: string;
  lastName: string;
  position: string;
  phone: string;
}

export interface CompanyDraft {
  name: string;
  code: string;
  vatCode: string;
  address: string;
  email: string;
  phone: string;
  contacts: ContactDraft[];
}

export interface Company extends CompanyDraft {
  id: string;
}
