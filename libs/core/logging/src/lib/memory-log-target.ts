import { Injectable } from '@angular/core';
import { LogTarget } from './log-target';
import { LoggingLevel } from './logging-level';

@Injectable()
export class MemoryLogTarget implements LogTarget {
  output: Record<LoggingLevel, unknown[]> = {
    [LoggingLevel.ERROR]: [],
    [LoggingLevel.WARN]: [],
    [LoggingLevel.DEBUG]: [],
    [LoggingLevel.INFO]: [],
    [LoggingLevel.TRACE]: [],
    [LoggingLevel.OFF]: [],
  };

  log(level: LoggingLevel, message: unknown, additional: unknown[] = []): void {
    if (typeof message === 'object') {
      try {
        message = JSON.stringify(message, null, 2);
      } catch {
        additional = [message, ...additional];
        message = 'Circular object in message.';
      }
    }

    this.output[level].push(message, ...additional);
  }
}
