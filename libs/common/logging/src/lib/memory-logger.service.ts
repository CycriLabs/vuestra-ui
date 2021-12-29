import { Injectable, Optional } from '@angular/core';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';

type LoggerMemory = 'log' | 'error' | 'warn' | 'debug' | 'info' | 'trace';

@Injectable()
export class MemoryLogger extends Logger {
  private readonly _clientLogLevel: LoggingLevel;
  private readonly _options: LoggingConfiguration;

  output: Record<LoggerMemory, any[]> = {
    log: [],
    error: [],
    warn: [],
    debug: [],
    info: [],
    trace: [],
  };

  constructor(@Optional() options?: LoggingConfiguration) {
    super();
    this._options = Object.assign({}, defaultConfig, options);
    this._clientLogLevel = this._options.level;
  }

  log(message: any, ...additional: any[]): void {
    this._log('log', LoggingLevel.log, message, additional);
  }

  error(message: any, ...additional: any[]): void {
    this._log('error', LoggingLevel.error, message, additional);
  }

  warn(message: any, ...additional: any[]): void {
    this._log('warn', LoggingLevel.warn, message, additional);
  }

  debug(message: any, ...additional: any[]) {
    this._log('debug', LoggingLevel.debug, message, additional);
  }

  info(message: any, ...additional: any[]) {
    this._log('info', LoggingLevel.info, message, additional);
  }

  trace(message: any, ...additional: any[]) {
    this._log('trace', LoggingLevel.trace, message, additional);
  }

  get(memory: LoggerMemory) {
    return this.output[memory];
  }

  private _log(
    memory: LoggerMemory,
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
        message = JSON.stringify(message, null, 2);
      } catch (e) {
        additional = [message, ...additional];
        message = 'Circular object in message.';
      }
    }

    this.output[memory].push(message, ...additional);
  }
}
