import { LoggingLevel } from './logging-level';

export interface LogTarget {
  log(level: LoggingLevel, message: unknown, additional: unknown[]): void;
}
