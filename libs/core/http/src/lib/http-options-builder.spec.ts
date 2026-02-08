import { HttpParams } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { createOptions, toHttpParams } from './http-options-builder';

describe('HttpOptionsBuilder', () => {
  describe('createOptions', () => {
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

    it('should ignore additional params in collection params', () => {
      const options = createOptions({
        collectionParams: {
          $skip: 3,
          $top: 7,
          $unknown: 'active',
        } as any,
      });

      expect(options?.params?.toString()).toEqual('$top=7&$skip=3');
    });

    it('should ignore empty collection params', () => {
      const options = createOptions({
        params: new HttpParams().set('filter', 'active'),
      });

      expect(options?.params?.toString()).toEqual('filter=active');
    });

    it('should handle multiple params per key', () => {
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

    it('should handle plain objects', () => {
      const options = createOptions({
        collectionParams: {
          $top: 7,
          $skip: 3,
        },
        params: new HttpParams({
          fromObject: {
            filter: ['active', 'inactive'],
            name: 'Test',
          },
        }),
      });

      expect(options?.params?.toString()).toEqual(
        '$top=7&$skip=3&filter=active&filter=inactive&name=Test'
      );
    });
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
