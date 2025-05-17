import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { isNumber } from './is-number';

describe('isNumber', () => {
  it('should return number, input is numeric', () => {
    const obj = '2000';
    let invoke = 0;

    of(obj)
      .pipe(isNumber())
      .subscribe(() => invoke++);

    expect(invoke).toBe(1);
  });

  it('should not complete, input is not numeric', () => {
    const obj1 = 'no number';
    let invoke = 0;

    of(obj1)
      .pipe(isNumber())
      .subscribe(() => invoke++);

    expect(invoke).toBe(0);
  });
});
