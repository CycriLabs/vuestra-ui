import { TestBed } from '@angular/core/testing';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';
import { provideLogging } from './logging.providers';

describe('ConsoleLogTarget', () => {
  const consoleMock = vi
    .spyOn(console, 'log')
    .mockImplementation(() => undefined);

  let logger: Logger;

  afterAll(() => {
    consoleMock.mockReset();
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CURRENT_DATE_FACTORY,
          useFactory: () => () => new Date(Date.UTC(2000, 1, 1, 12, 35)),
        },
        provideLogging({
          level: LoggingLevel.DEBUG,
          details: true,
        }),
      ],
    });

    logger = TestBed.inject(Logger);
  });

  afterEach(() => {
    consoleMock.mockClear();
  });

  it('should not log empty messages', () => {
    logger.info(null);
    logger.info(undefined);
    logger.info('');

    expect(consoleMock).toHaveBeenCalledTimes(0);
  });

  it('should log error messages', () => {
    logger.error('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [ERROR]',
      'color:red',
      'Should be cached.'
    );
  });

  it('should log warn messages', () => {
    logger.warn('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [WARN]',
      'color:orange',
      'Should be cached.'
    );
  });

  it('should log debug messages', () => {
    logger.debug('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [DEBUG]',
      'color:teal',
      'Should be cached.'
    );
  });

  it('should log info messages', () => {
    logger.info('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [INFO]',
      'color:gray',
      'Should be cached.'
    );
  });

  it('should not log trace messages, log level is higher', () => {
    logger.trace('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(0);
  });

  it('should store circular json as object', () => {
    const node: { msg: string; child: unknown } = { msg: 'abc', child: null };
    const child = { parent: node };
    node.child = child;

    logger.info(node);

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [INFO]',
      'color:gray',
      'Circular object in message.',
      node
    );
  });
});
