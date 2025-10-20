import { HttpParams } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { createOptions, toHttpParams } from './http-options-builder';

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

  describe('toHttpParams', () => {
    it('should convert params to http params', () => {
      const params = {
        title: 'Test',
        $top: 40,
        $skip: 10,
      };

      const httpParams = toHttpParams(params);

      expect(httpParams.toString()).toEqual('title=Test&$top=40&$skip=10');
    });

    it('should handle array values', () => {
      const params = {
        type: ['A', 'B', 'C'],
        $top: 40,
        $skip: 10,
      };

      const httpParams = toHttpParams(params);

      expect(httpParams.toString()).toEqual(
        'type=A&type=B&type=C&$top=40&$skip=10'
      );
    });
  });
});
