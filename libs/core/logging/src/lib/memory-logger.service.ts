import { inject, Injectable } from '@angular/core';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';

type LoggerMemory = 'error' | 'warn' | 'debug' | 'info' | 'trace';

@Injectable()
export class MemoryLogger extends Logger {
  readonly globalOptions = inject(LoggingConfiguration, {
    optional: true,
  });

  private readonly clientLogLevel: LoggingLevel;
  private readonly options: LoggingConfiguration;

  output: Record<LoggerMemory, unknown[]> = {
    error: [],
    warn: [],
    debug: [],
    info: [],
    trace: [],
  };

  constructor() {
    super();
    this.options = Object.assign({}, defaultConfig, this.globalOptions);
    this.clientLogLevel = this.options.level;
  }

  error(message: unknown, ...additional: unknown[]): void {
    this.log('error', LoggingLevel.error, message, additional);
  }

  warn(message: unknown, ...additional: unknown[]): void {
    this.log('warn', LoggingLevel.warn, message, additional);
  }

  debug(message: unknown, ...additional: unknown[]) {
    this.log('debug', LoggingLevel.debug, message, additional);
  }

  info(message: unknown, ...additional: unknown[]) {
    this.log('info', LoggingLevel.info, message, additional);
  }

  trace(message: unknown, ...additional: unknown[]) {
    this.log('trace', LoggingLevel.trace, message, additional);
  }

  get(memory: LoggerMemory) {
    return this.output[memory];
  }

  private log(
    memory: LoggerMemory,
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

    this.output[memory].push(message, ...additional);
  }
}
