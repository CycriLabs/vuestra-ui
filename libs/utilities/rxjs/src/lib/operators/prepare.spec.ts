import { fakeAsync, tick } from '@angular/core/testing';
import { asyncScheduler, scheduled } from 'rxjs';
import { delay } from 'rxjs/operators';
import { prepare } from './prepare';

describe('prepare operator', () => {
  it('should subscribe to source after callback', fakeAsync(() => {
    let value = null;

    const source$ = scheduled(['efg'], asyncScheduler).pipe(
      prepare(() => (value = 'abc')),
      delay(100)
    );

    source$.subscribe(result => {
      expect(result).toBe('efg');
    });
    expect(value).toBe('abc');
    tick(100);
  }));
});
