export const ValuationKinds = [
  'OPENING_ANCHOR',
  'CURRENT_ANCHOR',
  'RECONCILIATION',
] as const;

export type ValuationKind = (typeof ValuationKinds)[number];

export const ValuationKindNames: Record<ValuationKind, string> = {
  OPENING_ANCHOR: 'Opening balance',
  CURRENT_ANCHOR: 'Current balance',
  RECONCILIATION: 'Reconciliation',
};

export interface ValuationDto {
  id: string;
  accountId: string;
  kind: ValuationKind;
  date: string;
  /** Absolute balance of the account at the given date. */
  amount: number;
  currency: string;
  name?: string;
  notes?: string;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateValuationDto {
  date: string;
  amount: number;
  name?: string | null;
  notes?: string | null;
  tagIds?: string[];
}

export interface UpdateValuationDto {
  date?: string;
  amount?: number;
  name?: string | null;
  notes?: string | null;
}

export interface ReconcileAccountDto {
  date: string;
  balance: number;
  notes?: string | null;
}

export interface ReconciliationDto {
  date: string;
  calculatedBalance: number;
  actualBalance: number;
  difference: number;
}

export interface ReconciliationParams {
  date: string;
  balance: number;
}
