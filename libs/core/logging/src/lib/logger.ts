export abstract class Logger {
  abstract trace(message: unknown, ...additional: unknown[]): void;

  abstract debug(message: unknown, ...additional: unknown[]): void;

  abstract info(message: unknown, ...additional: unknown[]): void;

  abstract warn(message: unknown, ...additional: unknown[]): void;

  abstract error(message: unknown, ...additional: unknown[]): void;
}
