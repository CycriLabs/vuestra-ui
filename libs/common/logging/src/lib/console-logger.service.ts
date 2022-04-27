import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, Optional, PLATFORM_ID } from '@angular/core';
import { CURRENT_DATE_FACTORY } from '@eam-js/common/time';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';

@Injectable()
export class ConsoleLogger extends Logger {
  private readonly _clientLogLevel: LoggingLevel;
  private readonly _isIE: boolean;
  private readonly _options: LoggingConfiguration;

  private static getColor(level: LoggingLevel): string {
    switch (level) {
      case LoggingLevel.trace:
        return 'blue';
      case LoggingLevel.debug:
        return 'teal';
      case LoggingLevel.info:
      case LoggingLevel.log:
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
    // eslint-disable-next-line @typescript-eslint/ban-types
    @Inject(PLATFORM_ID) private readonly platformId: Object,
    @Inject(CURRENT_DATE_FACTORY)
    private readonly _currentDateFactory: () => Date,
    @Optional() options?: LoggingConfiguration
  ) {
    super();

    this._options = Object.assign({}, defaultConfig, options);
    this._clientLogLevel = this._options.level;
    this._isIE =
      isPlatformBrowser(this.platformId) &&
      !!(
        navigator.userAgent.indexOf('MSIE') !== -1 ||
        navigator.userAgent.match(/Trident\//) ||
        navigator.userAgent.match(/Edge\//)
      );
  }

  private timestamp() {
    return this._currentDateFactory().toISOString();
  }

  trace(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.trace, message, additional);
  }

  debug(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.debug, message, additional);
  }

  info(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.info, message, additional);
  }

  log(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.log, message, additional);
  }

  warn(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.warn, message, additional);
  }

  error(message: any, ...additional: any[]): void {
    this._log(LoggingLevel.error, message, additional);
  }

  private _log(
    level: LoggingLevel,
    message: any,
    additional: any[] = []
  ): void {
    if (!message) {
      return;
    }

    // if log level is below configured, simply return
    if (level < this._clientLogLevel) {
      return;
    }

    if (typeof message === 'object') {
      try {
        message =
          level === LoggingLevel.error
            ? message.toString()
            : JSON.stringify(message, null, 2);
      } catch (e) {
        additional = [message, ...additional];
        message = 'Circular object in message.';
      }
    }

    if (this._isIE) {
      return this._logIE(level, message, additional);
    }

    const color = ConsoleLogger.getColor(level);
    // eslint-disable-next-line no-console
    console.log(
      `%c${this.timestamp()} [${LoggingLevel[level]}]`,
      `color:${color}`,
      message,
      ...additional
    );
  }

  private _logIE(level: LoggingLevel, message: string, additional: any[]) {
    switch (level) {
      case LoggingLevel.warn:
        console.warn(
          `${this.timestamp()} [${LoggingLevel[level]}] `,
          message,
          ...additional
        );
        break;
      case LoggingLevel.error:
        console.error(
          `${this.timestamp()} [${LoggingLevel[level]}] `,
          message,
          ...additional
        );
        break;
      case LoggingLevel.info:
        // eslint-disable-next-line no-console, no-restricted-syntax
        console.info(
          `${this.timestamp()} [${LoggingLevel[level]}] `,
          message,
          ...additional
        );
        break;
      default:
        // eslint-disable-next-line no-console
        console.log(
          `${this.timestamp()} [${LoggingLevel[level]}] `,
          message,
          ...additional
        );
    }
  }
}
