import { asyncScheduler, delay, observeOn, scheduled, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { indicate } from './indicate';

describe('indicate operator', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should indicate an async process', () => {
    let indicator = false;

    const source$ = scheduled(['abc'], asyncScheduler).pipe(
      indicate(loading => (indicator = loading)),
      delay(100)
    );

    source$.subscribe(result => {
      expect(result).toBe('abc');
    });
    expect(indicator).toBeTruthy();
    vi.advanceTimersByTime(100);
    expect(indicator).toBeFalsy();
  });

  it('should indicate an async process, process errored', () => {
    let indicator = false;

    const source$ = throwError(() => 'some error').pipe(
      observeOn(asyncScheduler),
      indicate(loading => (indicator = loading)),
      delay(100)
    );

    source$.subscribe({
      error: err => expect(err).toBe('some error'),
    });
    expect(indicator).toBeTruthy();
    vi.advanceTimersByTime(100);
    expect(indicator).toBeFalsy();
  });
});
