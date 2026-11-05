import {
  hidden,
  min,
  required,
  schema,
  validate,
} from '@angular/forms/signals';
import { format } from '@vuestra/core/time';
import {
  AccountDto,
  AccountTypeTraits,
  CreateTransferDto,
} from '@vuestra/finances/api';

export interface TransferModel {
  from: AccountDto | null;
  to: AccountDto | null;
  amount: number;
  /** Amount on the destination account, only used if the currencies differ. */
  toAmount: number;
  issueDate: Date;
  description: string;
  notes: string;
}

export function toTransferModel(from: AccountDto | null): TransferModel {
  return {
    from,
    to: null,
    amount: 0,
    toAmount: 0,
    issueDate: new Date(),
    description: '',
    notes: '',
  };
}

function differentCurrencies(
  from: AccountDto | null,
  to: AccountDto | null
): boolean {
  return !!from && !!to && from.currency !== to.currency;
}

/**
 * @param sameAccountMessage message shown if both accounts are the same
 */
export function transferSchema(sameAccountMessage: () => string) {
  return schema<TransferModel>(schemaPath => {
    required(schemaPath.from);
    required(schemaPath.to);
    required(schemaPath.issueDate);
    min(schemaPath.amount, 0.01);
    validate(schemaPath.to, ({ value, valueOf }) =>
      value() && value()?.id === valueOf(schemaPath.from)?.id
        ? { kind: 'same-account', message: sameAccountMessage() }
        : undefined
    );

    // the destination amount is only needed if the currencies differ
    hidden(schemaPath.toAmount, {
      when: ({ valueOf }) =>
        !differentCurrencies(valueOf(schemaPath.from), valueOf(schemaPath.to)),
    });
    min(schemaPath.toAmount, 0.01);
  });
}

export function defaultTransferDescription(
  from: AccountDto | null,
  to: AccountDto | null
): string {
  return from && to ? `${from.name} → ${to.name}` : '';
}

/**
 * Translation key describing how the backend books the outflow, depending on
 * the destination account.
 */
export function transferKindHint(to: AccountDto | null): string | null {
  if (!to) {
    return null;
  }
  if (to.type === 'LOAN') {
    return 'kind-loan-payment';
  }
  return AccountTypeTraits[to.type].classification === 'LIABILITY'
    ? 'kind-cc-payment'
    : null;
}

export function toTransferPayload(
  from: AccountDto,
  to: AccountDto,
  model: TransferModel
): CreateTransferDto {
  return {
    fromAccountId: from.id,
    toAccountId: to.id,
    description:
      model.description.trim() || defaultTransferDescription(from, to),
    amount: model.amount,
    toAmount: differentCurrencies(from, to) ? model.toAmount : null,
    notes: model.notes.trim() || null,
    issueDate: format(model.issueDate, "yyyy-MM-dd'T'HH:mm:ss"),
  };
}
