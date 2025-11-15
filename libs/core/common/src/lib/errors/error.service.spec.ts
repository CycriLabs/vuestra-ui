import { TestBed } from '@angular/core/testing';
import { provideLoggerTesting } from '@eam-js/core/logging/testing';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { ErrorService } from './error.service';

const CURRENT_DATE = new Date(2000, 1, 1, 12, 35);

describe('ErrorService', () => {
  let errorService: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CURRENT_DATE_FACTORY,
          useFactory: () => () => CURRENT_DATE,
        },
        provideLoggerTesting(),
      ],
      // Here we do not want to rethrow errors to have correct counter
      // otherwise, Angular testing module will rethrow them and fail the tests
      // with two errors: original and rethrown
      rethrowApplicationErrors: false,
    });

    errorService = TestBed.inject(ErrorService);

    // Clear any errors from initialization
    errorService.clearAll();
  });

  it('should set collect errors', () => {
    const testError1 = new Error('Test error 1');
    const testError2 = new Error('Test error 2');

    errorService.log(testError1);
    errorService.log(testError2);

    const errors = errorService.errors();

    expect(errors.length).toBe(2);
    expect(errors[0].message).toBe('Test error 2');
    expect(errors[0].error).toBe(testError2);
    expect(errors[1].message).toBe('Test error 1');
    expect(errors[1].error).toBe(testError1);
  });

  it('should clear errors', () => {
    const testError1 = new Error('Test error 1');
    const testError2 = new Error('Test error 2');

    errorService.log(testError1);
    errorService.log(testError2);

    const errors = errorService.errors();

    expect(errors.length).toBe(2);

    errorService.clearAll();

    const clearedErrors = errorService.errors();
    expect(clearedErrors.length).toBe(0);
  });

  it('should convert errors to ApplicationError', () => {
    const testError1 = new Error('Test error 1');

    errorService.log(testError1);

    const errors = errorService.errors();

    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe('Test error 1');
    expect(errors[0].error).toBe(testError1);
    expect(errors[0].timestamp).toBe(CURRENT_DATE.getTime());
  });
});
