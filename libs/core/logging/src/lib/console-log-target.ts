/* eslint-disable no-console */
import { Injectable } from '@angular/core';
import { LogTarget } from './log-target';
import { LoggingLevel } from './logging-level';

export const COLORS = {
  [LoggingLevel.TRACE]: 'blue',
  [LoggingLevel.DEBUG]: 'teal',
  [LoggingLevel.INFO]: 'gray',
  [LoggingLevel.WARN]: 'orange',
  [LoggingLevel.ERROR]: 'red',
  [LoggingLevel.OFF]: 'black',
} as const;

function getColor(level: LoggingLevel): string {
  return COLORS[level] || COLORS[LoggingLevel.OFF];
}

@Injectable()
export class ConsoleLogTarget implements LogTarget {
  log(level: LoggingLevel, message: unknown, additional: unknown[] = []): void {
    if (typeof message === 'object') {
      try {
        message = JSON.stringify(message, null, 2);
      } catch {
        additional = [message, ...additional];
        message = 'Circular object in message.';
      }
    }

    const color = getColor(level);
    console.log(
      `%c${this.createTimestamp()} [${LoggingLevel[level]}]`,
      `color:${color}`,
      message,
      ...additional
    );
  }

  private createTimestamp() {
    return new Date().toISOString();
  }
}
