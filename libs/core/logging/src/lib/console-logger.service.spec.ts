import { TestBed } from '@angular/core/testing';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConsoleLogger } from './console-logger.service';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';
import { provideLogging } from './logging.providers';

describe('ConsoleLogger', () => {
  const consoleMock = vi
    .spyOn(console, 'log')
    .mockImplementation(() => undefined);

  let logger: ConsoleLogger;

  afterAll(() => {
    consoleMock.mockReset();
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideLogging({
          level: LoggingLevel.DEBUG,
          details: true,
        }),
        {
          provide: CURRENT_DATE_FACTORY,
          useFactory: () => () => new Date(2000, 1, 1, 12, 35),
        },
      ],
    });

    logger = TestBed.inject(Logger) as ConsoleLogger;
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
      '%c2000-02-01T12:35:00.000Z [error]',
      'color:red',
      'Should be cached.'
    );
    consoleMock.mockClear();
  });

  it('should log warn messages', () => {
    logger.warn('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [warn]',
      'color:red',
      'Should be cached.'
    );
    consoleMock.mockClear();
  });

  it('should log debug messages', () => {
    logger.debug('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [debug]',
      'color:teal',
      'Should be cached.'
    );
    consoleMock.mockClear();
  });

  it('should log info messages', () => {
    logger.info('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [info]',
      'color:gray',
      'Should be cached.'
    );
    consoleMock.mockClear();
  });

  it('should not log trace messages, log level is higher', () => {
    logger.trace('Should be cached.');

    expect(consoleMock).toHaveBeenCalledTimes(0);
    consoleMock.mockClear();
  });

  it('should store circular json as object', () => {
    const node: { msg: string; child: unknown } = { msg: 'abc', child: null };
    const child = { parent: node };
    node.child = child;

    logger.info(node);

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [info]',
      'color:gray',
      'Circular object in message.',
      node
    );
    consoleMock.mockClear();
  });
});
