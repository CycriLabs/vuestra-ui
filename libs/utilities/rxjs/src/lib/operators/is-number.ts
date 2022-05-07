import { Observable, OperatorFunction, pipe, UnaryFunction } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export function isNumber<T>(): UnaryFunction<
  Observable<T | null | undefined>,
  Observable<number>
> {
  return pipe(
    filter(
      data =>
        typeof data === 'number' ||
        (typeof data === 'string' && !isNaN(parseFloat(data)))
    ),
    map(number => Number(number))
  ) as OperatorFunction<T | null | undefined, number>;
}
