import { AccountStatus } from './account-status';

export interface UpdateAccountDto {
  name?: string;
  description?: string | null;
  currency?: string;
  status?: AccountStatus;
}
