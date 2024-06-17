import { AccountStatus } from './account-status';

export interface AccountDto {
  id: string;
  name: string;
  description: string;
  currency: string;
  status: AccountStatus;
  creator: string;
  created: string;
  updated: string;
}
