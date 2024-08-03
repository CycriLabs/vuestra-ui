import { AccountStatus } from './account-status';

export interface CreateAccountDto {
  name: string;
  description: string | null;
  currency: string;
  status: AccountStatus;
}
