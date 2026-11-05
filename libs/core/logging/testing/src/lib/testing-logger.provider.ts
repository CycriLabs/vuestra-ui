import { Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  LOG_TARGET,
  Logger,
  LoggingConfiguration,
  LoggingLevel,
  MemoryLogTarget,
} from '@vuestra/core/logging';

/**
 * Provides a mock logger for testing purposes.
 */
export function provideLoggerTesting(): Provider[] {
  return [
    {
      provide: LoggingConfiguration,
      useValue: {
        level: LoggingLevel.TRACE,
        details: true,
      },
    },
    Logger,
    { provide: LOG_TARGET, useClass: MemoryLogTarget, multi: true },
  ];
}

/**
 * Returns the instance of MemoryLogTarget injected from LOG_TARGET.
 */
export function injectMemoryLogTarget(): MemoryLogTarget {
  const logTarget = TestBed.inject(LOG_TARGET).find(
    e => e instanceof MemoryLogTarget
  );
  if (!logTarget) {
    throw Error(`Log target 'MemoryLogTarget' must be defined`);
  }
  return logTarget;
}
