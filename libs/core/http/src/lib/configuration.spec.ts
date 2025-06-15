import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { API_URL, BATCHES_URL, HttpConfiguration } from './configuration';

describe('HttpConfiguration', () => {
  let service: HttpConfiguration;

  describe('without providers', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [HttpConfiguration],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should be created', () => {
      expect(service).toBeDefined();
    });

    it('should have empty apiUrl when no API_URL token is provided', () => {
      expect(service.apiUrl).toBe('');
    });

    it('should have empty batchesUrl when no BATCHES_URL token is provided', () => {
      expect(service.batchesUrl).toBe('');
    });
  });

  describe('with API_URL token provided', () => {
    const mockApiUrl = 'https://api.example.com';

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          HttpConfiguration,
          { provide: API_URL, useValue: mockApiUrl },
        ],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should return the provided API URL', () => {
      expect(service.apiUrl).toBe(mockApiUrl);
    });

    it('should have empty batchesUrl when no BATCHES_URL token is provided', () => {
      expect(service.batchesUrl).toBe('');
    });
  });

  describe('with BATCHES_URL token provided', () => {
    const mockBatchesUrl = 'https://batches.example.com';

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          HttpConfiguration,
          { provide: BATCHES_URL, useValue: mockBatchesUrl },
        ],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should return the provided batches URL', () => {
      expect(service.batchesUrl).toBe(mockBatchesUrl);
    });

    it('should have empty apiUrl when no API_URL token is provided', () => {
      expect(service.apiUrl).toBe('');
    });
  });

  describe('with both tokens provided', () => {
    const mockApiUrl = 'https://api.example.com';
    const mockBatchesUrl = 'https://batches.example.com';

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          HttpConfiguration,
          { provide: API_URL, useValue: mockApiUrl },
          { provide: BATCHES_URL, useValue: mockBatchesUrl },
        ],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should return the provided API URL', () => {
      expect(service.apiUrl).toBe(mockApiUrl);
    });

    it('should return the provided batches URL', () => {
      expect(service.batchesUrl).toBe(mockBatchesUrl);
    });
  });

  describe('with null token values', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          HttpConfiguration,
          { provide: API_URL, useValue: null },
          { provide: BATCHES_URL, useValue: null },
        ],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should fallback to empty string for apiUrl when token is null', () => {
      expect(service.apiUrl).toBe('');
    });

    it('should fallback to empty string for batchesUrl when token is null', () => {
      expect(service.batchesUrl).toBe('');
    });
  });

  describe('with undefined token values', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          HttpConfiguration,
          { provide: API_URL, useValue: undefined },
          { provide: BATCHES_URL, useValue: undefined },
        ],
      });
      service = TestBed.inject(HttpConfiguration);
    });

    it('should fallback to empty string for apiUrl when token is undefined', () => {
      expect(service.apiUrl).toBe('');
    });

    it('should fallback to empty string for batchesUrl when token is undefined', () => {
      expect(service.batchesUrl).toBe('');
    });
  });
});
