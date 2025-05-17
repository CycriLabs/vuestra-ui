import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CoreFacade } from '@eam-js/core';
import { signalStore } from '@ngrx/signals';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { withRouteParams } from './with-route-params';

describe('withRouteParams', () => {
  function init() {
    const Store = signalStore(
      withRouteParams((params, data) => {
        return {
          test: params['test'],
          foo: params['foo'],
          bar: params['bar'] === 'true',
          data: data as { x: number },
        };
      })
    );

    TestBed.configureTestingModule({
      providers: [
        Store,
        provideRouter([]),
        {
          provide: CoreFacade,
          useValue: {
            selectRoutePrams: () =>
              of({ test: 'test2', foo: 'foo2', bar: 'true' }),
            selectRouteData: () => of({ x: 1 }),
          },
        },
      ],
    });
    return { store: TestBed.inject(Store) };
  }

  it('should created computed of params and data', () => {
    const { store } = init();
    expect(store.test()).toBe('test2');
    expect(store.foo()).toBe('foo2');
    expect(store.bar()).toBe(true);
    expect(store.data()).toEqual({ x: 1 });
  });
});
