import { Injectable, Optional } from '@angular/core';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';

type LoggerMemory = 'error' | 'warn' | 'debug' | 'info' | 'trace';

@Injectable()
export class MemoryLogger extends Logger {
  private readonly clientLogLevel: LoggingLevel;
  private readonly options: LoggingConfiguration;

  output: Record<LoggerMemory, any[]> = {
    error: [],
    warn: [],
    debug: [],
    info: [],
    trace: [],
  };

  constructor(@Optional() options?: LoggingConfiguration) {
    super();
    this.options = Object.assign({}, defaultConfig, options);
    this.clientLogLevel = this.options.level;
  }

  error(message: any, ...additional: any[]): void {
    this.log('error', LoggingLevel.error, message, additional);
  }

  warn(message: any, ...additional: any[]): void {
    this.log('warn', LoggingLevel.warn, message, additional);
  }

  debug(message: any, ...additional: any[]) {
    this.log('debug', LoggingLevel.debug, message, additional);
  }

  info(message: any, ...additional: any[]) {
    this.log('info', LoggingLevel.info, message, additional);
  }

  trace(message: any, ...additional: any[]) {
    this.log('trace', LoggingLevel.trace, message, additional);
  }

  get(memory: LoggerMemory) {
    return this.output[memory];
  }

  private log(
    memory: LoggerMemory,
    level: LoggingLevel,
    message: any,
    additional: any[] = []
  ): void {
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

    this.output[memory].push(message, ...additional);
  }
}
