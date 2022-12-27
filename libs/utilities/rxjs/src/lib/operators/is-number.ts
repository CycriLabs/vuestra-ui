import {
  filter,
  map,
  Observable,
  OperatorFunction,
  pipe,
  UnaryFunction,
} from 'rxjs';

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
