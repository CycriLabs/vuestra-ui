import { LoggingLevel } from './logging-level';

export class LoggingConfiguration {
  level = LoggingLevel.error;
  details = false;
}

export const defaultConfig: LoggingConfiguration = {
  level: LoggingLevel.error,
  details: false,
};
