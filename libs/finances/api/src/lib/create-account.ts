import { AccountStatus } from './account-status';

export interface CreateAccountDto {
  name: string;
  description?: string | null | undefined;
  currency: string;
  status: AccountStatus;
}
