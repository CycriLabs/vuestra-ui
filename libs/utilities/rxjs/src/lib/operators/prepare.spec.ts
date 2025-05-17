import { asyncScheduler, delay, scheduled } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { prepare } from './prepare';

describe('prepare operator', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should subscribe to source after callback', () => {
    let value = null;

    const source$ = scheduled(['efg'], asyncScheduler).pipe(
      prepare(() => (value = 'abc')),
      delay(100)
    );

    source$.subscribe(result => {
      expect(result).toBe('efg');
    });
    expect(value).toBe('abc');
    vi.advanceTimersByTime(100);
  });
});
