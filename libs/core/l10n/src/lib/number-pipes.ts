import { Pipe, PipeTransform } from '@angular/core';
import {
  TranslocoCurrencyPipe as BaseCurrencyPipe,
  TranslocoDecimalPipe as BaseDecimalPipe,
  TranslocoPercentPipe as BasePercentPipe,
} from '@jsverse/transloco-locale';

// The transloco-locale pipes already render nullish values as an empty
// string, but their signatures don't admit them. These widen the signatures,
// matching Angular's number pipes.

type Nullable<T> = T | null | undefined;
type Rest<T extends (...args: never[]) => unknown> =
  Parameters<T> extends [unknown, ...infer R] ? R : never;

@Pipe({ name: 'translocoCurrency', pure: false })
export class TranslocoCurrencyPipe
  extends BaseCurrencyPipe
  implements PipeTransform
{
  override transform(
    value: Nullable<number | string>,
    ...args: Rest<BaseCurrencyPipe['transform']>
  ): string {
    return super.transform(value as number | string, ...args);
  }
}

@Pipe({ name: 'translocoDecimal', pure: false })
export class TranslocoDecimalPipe
  extends BaseDecimalPipe
  implements PipeTransform
{
  override transform(
    value: Nullable<number | string>,
    ...args: Rest<BaseDecimalPipe['transform']>
  ): string {
    return super.transform(value as number | string, ...args);
  }
}

@Pipe({ name: 'translocoPercent', pure: false })
export class TranslocoPercentPipe
  extends BasePercentPipe
  implements PipeTransform
{
  override transform(
    value: Nullable<number | string>,
    ...args: Rest<BasePercentPipe['transform']>
  ): string {
    return super.transform(value as number | string, ...args);
  }
}
