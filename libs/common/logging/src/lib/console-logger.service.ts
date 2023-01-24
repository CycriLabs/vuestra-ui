import { Inject, Injectable, Optional } from '@angular/core';
import { CURRENT_DATE_FACTORY, DateFactory } from '@eam-js/common/time';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';

@Injectable()
export class ConsoleLogger extends Logger {
  private readonly clientLogLevel: LoggingLevel;
  private readonly options: LoggingConfiguration;

  private static getColor(level: LoggingLevel): string {
    switch (level) {
      case LoggingLevel.trace:
        return 'blue';
      case LoggingLevel.debug:
        return 'teal';
      case LoggingLevel.info:
        return 'gray';
      case LoggingLevel.warn:
      case LoggingLevel.error:
        return 'red';
      case LoggingLevel.off:
      default:
        return 'black';
    }
  }

  constructor(
    @Inject(CURRENT_DATE_FACTORY)
    private readonly currentDateFactory: DateFactory,
    @Optional() options?: LoggingConfiguration
  ) {
    super();

    this.options = Object.assign({}, defaultConfig, options);
    this.clientLogLevel = this.options.level;
  }

  trace(message: any, ...additional: any[]): void {
    this.log(LoggingLevel.trace, message, additional);
  }

  debug(message: any, ...additional: any[]): void {
    this.log(LoggingLevel.debug, message, additional);
  }

  info(message: any, ...additional: any[]): void {
    this.log(LoggingLevel.info, message, additional);
  }

  warn(message: any, ...additional: any[]): void {
    this.log(LoggingLevel.warn, message, additional);
  }

  error(message: any, ...additional: any[]): void {
    this.log(LoggingLevel.error, message, additional);
  }

  private log(level: LoggingLevel, message: any, additional: any[] = []): void {
    if (!message || level < this.clientLogLevel) {
      return;
    }

    if (typeof message === 'object') {
      try {
        message = JSON.stringify(message, null, 2);
      } catch (e) {
        additional = [message, ...additional];
        message = 'Circular object in message.';
      }
    }

    const color = ConsoleLogger.getColor(level);
    // eslint-disable-next-line no-console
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
