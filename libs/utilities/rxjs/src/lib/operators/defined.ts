import {
  filter,
  Observable,
  OperatorFunction,
  pipe,
  UnaryFunction,
} from 'rxjs';

export function defined<T>(): UnaryFunction<
  Observable<T | undefined | null>,
  Observable<T>
> {
  return pipe(
    filter(data => data !== undefined && data !== null)
  ) as OperatorFunction<T | undefined | null, T>;
}
