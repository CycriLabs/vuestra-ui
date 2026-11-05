import { min, required, schema, validate } from '@angular/forms/signals';
import { format } from '@vuestra/core/time';
import { CreateTradeDto, SecurityDto, TradeType } from '@vuestra/finances/api';

/** The parts of a security a trade needs. */
export type SecurityRef = Pick<
  SecurityDto,
  'id' | 'ticker' | 'name' | 'currency'
>;

export interface TradeModel {
  type: TradeType;
  security: SecurityRef | null;
  date: Date;
  /** For dividends: the held quantity. */
  qty: number;
  /** For dividends: the dividend per unit. */
  price: number;
  fee: number;
  notes: string;
}

const DATE_FORMAT = 'yyyy-MM-dd';

export function toTradeModel(
  type: TradeType = 'BUY',
  security: SecurityRef | null = null,
  qty = 0,
  price = 0
): TradeModel {
  return {
    type,
    security,
    date: new Date(),
    qty,
    price,
    fee: 0,
    notes: '',
  };
}

/**
 * @param heldQty quantity of the security held, to validate sales
 * @param messages messages of the validation errors
 */
export function tradeSchema(
  heldQty: (securityId: string) => number | undefined,
  messages: { positive: () => string; exceedsHeld: () => string }
) {
  return schema<TradeModel>(schemaPath => {
    required(schemaPath.security);
    required(schemaPath.date);
    min(schemaPath.fee, 0);
    validate(schemaPath.qty, ({ value }) =>
      !(value() > 0)
        ? { kind: 'positive', message: messages.positive() }
        : undefined
    );
    validate(schemaPath.price, ({ value }) =>
      !(value() > 0)
        ? { kind: 'positive', message: messages.positive() }
        : undefined
    );
    validate(schemaPath.qty, ({ value, valueOf }) => {
      const security = valueOf(schemaPath.security);
      if (valueOf(schemaPath.type) !== 'SELL' || !security) {
        return undefined;
      }
      const held = heldQty(security.id);
      return held !== undefined && value() > held
        ? { kind: 'exceeds-held', message: messages.exceedsHeld() }
        : undefined;
    });
  });
}

/**
 * Cash the trade moves in the currency of the security: negative for buys,
 * positive for sales and dividends. Fees always reduce it.
 */
export function tradeAmount(model: TradeModel): number {
  const value = (model.qty || 0) * (model.price || 0);
  const fee = model.fee || 0;
  return (
    Math.round(((model.type === 'BUY' ? -value : value) - fee) * 100) / 100
  );
}

export function toCreateTrade(
  model: TradeModel,
  security: SecurityRef
): CreateTradeDto {
  return {
    securityId: security.id,
    type: model.type,
    date: format(model.date, DATE_FORMAT),
    qty: model.qty,
    price: model.price,
    fee: model.fee || null,
    notes: model.notes.trim() || null,
  };
}
