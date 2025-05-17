import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { truthy } from './truthy';

describe('truthy()', () => {
  it('should return object if it is truthy', () => {
    const obj = { name: 'test' };
    let invoke = 0;

    of(obj)
      .pipe(truthy())
      .subscribe(() => invoke++);

    expect(invoke).toBe(1);
  });

  it('should not complete, object is not truthy', () => {
    const obj1 = undefined;
    let invoke = 0;

    of(obj1)
      .pipe(truthy())
      .subscribe(() => invoke++);

    expect(invoke).toBe(0);
  });
});
