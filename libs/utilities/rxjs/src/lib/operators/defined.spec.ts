import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { defined } from './defined';

describe('defined', () => {
  it('should return object if it is defined', () => {
    const obj = { name: 'test' };
    let invoke = 0;

    of(obj)
      .pipe(defined())
      .subscribe(() => invoke++);

    expect(invoke).toBe(1);
  });

  it('should not complete if object is not defined', () => {
    const obj1 = undefined;
    let invoke = 0;

    of(obj1)
      .pipe(defined())
      .subscribe(() => invoke++);

    expect(invoke).toBe(0);
  });
});
