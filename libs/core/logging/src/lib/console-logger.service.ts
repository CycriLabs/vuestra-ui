import { inject, Injectable } from '@angular/core';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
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
export class ConsoleLogger extends Logger {
  private readonly currentDateFactory = inject(CURRENT_DATE_FACTORY);
  private readonly globalOptions = inject(LoggingConfiguration, {
    optional: true,
  });

  private readonly clientLogLevel: LoggingLevel;
  private readonly options: LoggingConfiguration;

  constructor() {
    super();

    this.options = Object.assign({}, defaultConfig, this.globalOptions);
    this.clientLogLevel = this.options.level;
  }

  trace(message: unknown, ...additional: unknown[]): void {
    this.log(LoggingLevel.TRACE, message, additional);
  }

  debug(message: unknown, ...additional: unknown[]): void {
    this.log(LoggingLevel.DEBUG, message, additional);
  }

  info(message: unknown, ...additional: unknown[]): void {
    this.log(LoggingLevel.INFO, message, additional);
  }

  warn(message: unknown, ...additional: unknown[]): void {
    this.log(LoggingLevel.WARN, message, additional);
  }

  error(message: unknown, ...additional: unknown[]): void {
    this.log(LoggingLevel.ERROR, message, additional);
  }

  private log(
    level: LoggingLevel,
    message: unknown,
    additional: unknown[] = []
  ): void {
    if (!message || level < this.clientLogLevel) {
      return;
    }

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
    return this.currentDateFactory().toISOString();
  }
}
