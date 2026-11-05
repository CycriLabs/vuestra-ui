import { TestBed } from '@angular/core/testing';
import { Logger, LoggingLevel } from '@vuestra/core/logging';
import {
  injectMemoryLogTarget,
  provideLoggerTesting,
} from './testing-logger.provider';

describe('TestingLoggerProvider', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideLoggerTesting()],
    });
  });

  it('should be defined', () => {
    const logger = TestBed.inject(Logger);

    expect(logger).toBeDefined();
  });

  it('should log to memory', () => {
    const logger = TestBed.inject(Logger);
    const logTarget = injectMemoryLogTarget();

    logger.info('Test log message');

    const event = logTarget.output[LoggingLevel.INFO];
    expect(event.length).toBe(1);
    expect(event[0]).toBe('Test log message');
  });
});
