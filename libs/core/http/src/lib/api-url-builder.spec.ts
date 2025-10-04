import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiUrlBuilder } from './api-url-builder';
import { HttpConfiguration } from './configuration';

@Injectable()
class TestApi extends ApiUrlBuilder {
  static readonly context = 'test';

  constructor() {
    super(TestApi.context);
  }
}

describe('ApiUrlBuilder', () => {
  let api: TestApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpConfiguration, TestApi],
    });

    api = TestBed.inject(TestApi);
  });

  describe('create', () => {
    it('should create an instance with a valid context', () => {
      expect(api).toBeInstanceOf(ApiUrlBuilder);
    });
  });

  describe('query', () => {
    it('should build a query URL with the correct context', () => {
      const builder = api.query();

      expect(builder.build()).toBe('/business/query/test');
    });
  });

  describe('command', () => {
    it('should build a command URL with the correct context', () => {
      const builder = api.command();

      expect(builder.build()).toBe('/business/command/test');
    });
  });

  describe('path', () => {
    it('should append a single path segment to the URL', () => {
      const builder = api.query().path('segment');

      expect(builder.build()).toBe('/business/query/test/segment');
    });

    it('should append multiple path segments to the URL', () => {
      const builder = api.query().path('segment1', 'segment2');

      expect(builder.build()).toBe('/business/query/test/segment1/segment2');
    });

    it('should handle empty path segments gracefully', () => {
      const builder = api.query().path('');

      expect(builder.build()).toBe('/business/query/test');
    });

    it('should handle undefined path segments', () => {
      const pathSegment = undefined;
      const builder = api.query().path(pathSegment as unknown as string);

      expect(builder.build()).toBe('/business/query/test');
    });

    it('should build multiple paths correctly', () => {
      const builder = api.query().path('segment1', 'segment2', 'segment3');

      expect(builder.build()).toBe(
        '/business/query/test/segment1/segment2/segment3'
      );

      const builder2 = api.command().path('segmentA', 'segmentB');
      expect(builder2.build()).toBe('/business/command/test/segmentA/segmentB');
    });
  });

  describe('build', () => {
    it('should error; query or command not called', () => {
      const builder = api;

      expect(() => {
        builder.build();
      }).toThrowError(
        'API URL is not initialized. Call query() or command() first.'
      );
    });
  });
});
