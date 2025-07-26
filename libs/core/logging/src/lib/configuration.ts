import { LoggingLevel } from './logging-level';

export class LoggingConfiguration {
  level = LoggingLevel.ERROR;
  details = false;
}

export const defaultConfig: LoggingConfiguration = {
  level: LoggingLevel.ERROR,
  details: false,
};
