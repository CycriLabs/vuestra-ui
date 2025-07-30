import { inject } from '@angular/core';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { LoggingLevel } from './logging-level';
import { LOG_TARGET } from './logging.providers';

export class Logger {
  private readonly globalOptions = inject(LoggingConfiguration, {
    optional: true,
  });
  private readonly targets = inject(LOG_TARGET);

  private readonly clientLogLevel: LoggingLevel;
  private readonly options: LoggingConfiguration;

  constructor() {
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
    additional: unknown[]
  ): void {
    if (!message || level < this.clientLogLevel) {
      return;
    }

    this.targets.forEach(target => target.log(level, message, additional));
  }
}
