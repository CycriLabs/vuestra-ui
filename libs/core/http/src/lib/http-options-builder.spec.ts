import { HttpParams } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { createOptions } from './http-options-builder';

describe('HttpOptionsBuilder', () => {
  it('should create options without parameters', () => {
    const options = createOptions();

    expect(options).toBeUndefined();
  });

  it('should create options with collection params', () => {
    const options = createOptions({
      collectionParams: {
        $skip: 0,
        $top: 10,
      },
    });

    options?.params?.toString();

    expect(options?.params?.toString()).toEqual('$top=10&$skip=0');
  });

  it('should create options with collection params', () => {
    const options = createOptions({
      collectionParams: {
        $skip: 0,
        $top: 10,
      },
    });

    expect(options?.params?.toString()).toEqual('$top=10&$skip=0');
  });

  it('should merge collection params with additional params', () => {
    const options = createOptions({
      collectionParams: {
        $skip: 0,
        $top: 10,
      },
      params: new HttpParams().set('filter', 'active'),
    });

    expect(options?.params?.toString()).toEqual(
      '$top=10&$skip=0&filter=active'
    );
  });

  it('should ignore empty collection params', () => {
    const options = createOptions({
      params: new HttpParams().set('filter', 'active'),
    });

    expect(options?.params?.toString()).toEqual('filter=active');
  });

  it('should ignore handle multiple params', () => {
    const options = createOptions({
      params: new HttpParams({
        fromObject: {
          filter: ['active', 'inactive'],
        },
      }),
    });

    expect(options?.params?.toString()).toEqual(
      'filter=active&filter=inactive'
    );
  });
});
