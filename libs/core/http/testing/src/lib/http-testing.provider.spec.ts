import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_GATEWAY, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from './http-testing.provider';

describe('provideHttpTesting', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });
  });

  it('should define testing services', () => {
    expect(TestBed.inject(HttpTestingController)).toBeDefined();
    expect(TestBed.inject(HttpClient)).toBeDefined();
    expect(TestBed.inject(QueryClient)).toBeDefined();
  });

  it('should use default gateway', () => {
    const apiGateway = TestBed.inject(API_GATEWAY);

    expect(apiGateway).toBe('https://api.cycrilabs.com');
  });

  it('should allow to overwrite options', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpTesting({
          apiGateway: 'https://custom-gateway.example.com',
          apiUrl: 'https://custom-gateway.example.com',
          batchesUrl: 'https://batches.custom-gateway.example.com',
        }),
      ],
    });

    const apiGateway = TestBed.inject(API_GATEWAY);

    expect(apiGateway).toBe('https://custom-gateway.example.com');
  });
});
