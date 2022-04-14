import { fakeAsync, tick } from '@angular/core/testing';
import { asyncScheduler, scheduled, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { indicate } from './indicate';

describe('indicate operator', () => {
  it('should indicate an async process', fakeAsync(() => {
    let inidicator = false;

    const source$ = scheduled(['abc'], asyncScheduler).pipe(
      indicate(loading => (inidicator = loading)),
      delay(100)
    );

    source$.subscribe(result => {
      expect(result).toBe('abc');
    });
    expect(inidicator).toBeTruthy();
    tick(100);
    expect(inidicator).toBeFalsy();
  }));

  it('should indicate an async process, process errored', fakeAsync(() => {
    let inidicator = false;

    const source$ = throwError('some error', asyncScheduler).pipe(
      indicate(loading => (inidicator = loading)),
      delay(100)
    );

    source$.subscribe({
      error: err => expect(err).toBe('some error'),
    });
    expect(inidicator).toBeTruthy();
    tick(100);
    expect(inidicator).toBeFalsy();
  }));
});
