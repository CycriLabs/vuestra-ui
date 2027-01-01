import {
  computed,
  effect,
  linkedSignal,
  Signal,
  untracked,
} from '@angular/core';
import {
  applyEach,
  form,
  maxLength,
  min,
  required,
  validate,
} from '@angular/forms/signals';
import { format } from '@vuestra/core/time';
import {
  TransactionDto,
  UpdateDraftTransactionDto,
} from '@vuestra/finances/api';
import { parseISO } from 'date-fns';

/** Whether money leaves (expense) or enters (income) the account. */
export type Direction = 'EXPENSE' | 'INCOME';

export interface DraftItemModel {
  id: string;
  /** In the direction of the transaction; a discount has a minus. */
  amount: number | null;
}

export interface DraftModel {
  description: string;
  direction: Direction;
  /** Without a sign, which follows from the direction. */
  amount: number | null;
  date: Date | null;
  items: DraftItemModel[];
}

/** The changed values, which are `null` while a field is empty. */
interface DraftChanges {
  date?: string | null;
  amount?: number | null;
  description?: string;
  items?: DraftItemModel[];
}

/** The backend stores the description in a column of this length. */
const DESCRIPTION_LENGTH = 255;

/**
 * Converts between an amount with its sign and one in the given direction. It
 * works both ways. Adding 0 turns -0 into 0.
 */
function inDirection(amount: number | null, direction: Direction) {
  return amount === null || direction === 'INCOME' ? amount : -amount + 0;
}

/** Rounds to the four decimal places of the backend, so 0.1 + 0.2 is 0.3. */
function round(amount: number) {
  return Math.round(amount * 10_000) / 10_000;
}

function formatDay(date: Date | null) {
  return date && format(date, 'yyyy-MM-dd');
}

function toModel(transaction: TransactionDto): DraftModel {
  const direction = transaction.amount > 0 ? 'INCOME' : 'EXPENSE';
  return {
    description: transaction.description ?? '',
    direction,
    amount: inDirection(transaction.amount, direction),
    date: parseISO(transaction.date),
    items: (transaction.items ?? []).map(({ id, amount }) => ({
      id,
      amount: inDirection(amount, direction),
    })),
  };
}

/** Takes the newly loaded values, but keeps those that the user changed. */
function rebase(
  current: DraftModel,
  before: DraftModel,
  after: DraftModel
): DraftModel {
  const pick = <T>(value: T, old: T | undefined, loaded: T) =>
    value === old ? loaded : value;
  // a new object for the same day would clear a date that is being typed
  const dayChanged =
    formatDay(current.date) === formatDay(before.date) &&
    formatDay(before.date) !== formatDay(after.date);

  return {
    description: pick(
      current.description,
      before.description,
      after.description
    ),
    direction: pick(current.direction, before.direction, after.direction),
    amount: pick(current.amount, before.amount, after.amount),
    date: dayChanged ? after.date : current.date,
    items: after.items.map(item => {
      const typed = current.items.find(({ id }) => id === item.id);
      const old = before.items.find(({ id }) => id === item.id);
      return typed
        ? { ...item, amount: pick(typed.amount, old?.amount, item.amount) }
        : item;
    }),
  };
}

function changesOf(saved: TransactionDto, model: DraftModel): DraftChanges {
  const changes: DraftChanges = {};

  const date = formatDay(model.date);
  if (date !== saved.date) {
    changes.date = date;
  }

  const amount = inDirection(model.amount, model.direction);
  if (amount !== saved.amount) {
    changes.amount = amount;
  }

  const description = model.description.trim();
  if (description !== (saved.description ?? '').trim()) {
    changes.description = description;
  }

  const savedItems = saved.items ?? [];
  // the backend sets a single item to the new amount unless it is sent
  const sendSingleItem = 'amount' in changes && savedItems.length === 1;
  const items = model.items
    .map(item => ({
      id: item.id,
      amount: inDirection(item.amount, model.direction),
    }))
    .filter(
      item =>
        sendSingleItem ||
        item.amount !== savedItems.find(({ id }) => id === item.id)?.amount
    );
  if (items.length > 0) {
    changes.items = items;
  }

  return changes;
}

/**
 * The form to correct a draft transaction. Another transaction discards what
 * was typed, the same one loaded again keeps it.
 */
export function injectDraftTransactionForm(
  transaction: Signal<TransactionDto>
) {
  /** What the backend has stored: ahead of the list until it is reloaded. */
  const saved = linkedSignal(() => transaction());
  const model = linkedSignal<TransactionDto, DraftModel>({
    source: saved,
    computation: (current, previous) =>
      previous?.source.id === current.id
        ? rebase(previous.value, toModel(previous.source), toModel(current))
        : toModel(current),
  });
  /** A single item follows the amount until the user changes it. */
  const itemEdited = linkedSignal({
    source: () => saved().id,
    computation: () => false,
  });

  const fields = form(model, path => {
    required(path.description);
    validate(path.description, ({ value }) =>
      value() && !value().trim() ? { kind: 'required' } : undefined
    );
    maxLength(path.description, DESCRIPTION_LENGTH);
    required(path.amount);
    min(path.amount, 0.01);
    required(path.date);
    applyEach(path.items, item => required(item.amount));
  });

  const changes = computed(() => changesOf(saved(), model()));

  const reset = () => {
    itemEdited.set(false);
    fields().reset(toModel(saved()));
  };

  // another transaction also clears the errors and texts that are no valid
  // value, e.g. of a date; the same one loaded again keeps them
  const transactionId = computed(() => transaction().id);
  effect(() => {
    if (transactionId()) {
      untracked(() => fields().reset());
    }
  });

  return {
    fields,
    /** Includes text that is no valid value and thus not in the model. */
    hasChanges: computed(
      () =>
        Object.keys(changes()).length > 0 ||
        fields()
          .errorSummary()
          .some(({ kind }) => kind === 'parse')
    ),
    /**
     * The sums if the items do not add up to the amount, in the direction of
     * the transaction like the fields. `null` while an amount is missing.
     */
    imbalance: computed(() => {
      const { amount, items } = model();
      if (amount === null || items.some(item => item.amount === null)) {
        return null;
      }
      const sum = round(
        items.reduce((total, item) => total + (item.amount ?? 0), 0)
      );
      const difference = round(amount - sum);
      return difference === 0 ? null : { amount, sum, difference };
    }),
    amountField: (itemId: string) =>
      fields.items[model().items.findIndex(({ id }) => id === itemId)]?.amount,
    /** To be called when the user has typed the amount of the transaction. */
    onAmountInput: () => {
      const { amount, items } = model();
      if (items.length !== 1 || itemEdited()) {
        return;
      }
      const before = toModel(saved());
      model.update(current => ({
        ...current,
        items: [
          {
            ...items[0],
            amount: amount === before.amount ? before.items[0].amount : amount,
          },
        ],
      }));
    },
    /** To be called when the user has typed the amount of an item. */
    onItemInput: () => itemEdited.set(true),
    reset,
    /** The request for the changes of a valid form. */
    request: () =>
      ({
        transactionId: saved().id,
        ...changes(),
      }) as UpdateDraftTransactionDto,
    /** Takes over the saved transaction; what was typed since then stays. */
    onSaved: (updated: TransactionDto) => {
      if (updated.id !== saved().id) {
        return;
      }
      saved.set(updated);
      if (Object.keys(changes()).length === 0) {
        reset();
      }
    },
  };
}
