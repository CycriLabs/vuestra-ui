import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { prepare } from './prepare';

export function indicate<T>(
  indicator: (indicator: boolean) => void
): (source: Observable<T>) => Observable<T> {
  return (source: Observable<T>): Observable<T> =>
    source.pipe(
      prepare(() => indicator(true)),
      finalize(() => indicator(false))
    );
}
