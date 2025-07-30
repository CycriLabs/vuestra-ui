import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';
import { LOG_TARGET, provideLogging } from './logging.providers';
import { MemoryLogTarget } from './memory-log-target';

describe('MemoryLogTarget', () => {
  let logger: Logger;
  let memoryTarget: MemoryLogTarget;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideLogging({
          level: LoggingLevel.DEBUG,
          details: true,
        }),
        {
          provide: LOG_TARGET,
          useClass: MemoryLogTarget,
          multi: true,
        },
      ],
    });

    logger = TestBed.inject(Logger);
    memoryTarget = TestBed.inject(LOG_TARGET)[0] as MemoryLogTarget;
  });

  it('should not store empty messages', () => {
    logger.info(null);
    logger.info(undefined);
    logger.info('');

    expect(memoryTarget.output[LoggingLevel.INFO]).toHaveLength(0);
  });

  it('should store log messages', () => {
    logger.error('Should be stored.');
    logger.warn('Should be stored.');
    logger.debug('Should be stored.');
    logger.info('Should be stored.');
    logger.trace('Should be stored.');

    expect(memoryTarget.output[LoggingLevel.ERROR]).toHaveLength(1);
    expect(memoryTarget.output[LoggingLevel.ERROR][0]).toBe(
      'Should be stored.'
    );
    expect(memoryTarget.output[LoggingLevel.WARN]).toHaveLength(1);
    expect(memoryTarget.output[LoggingLevel.WARN][0]).toBe('Should be stored.');
    expect(memoryTarget.output[LoggingLevel.DEBUG]).toHaveLength(1);
    expect(memoryTarget.output[LoggingLevel.DEBUG][0]).toBe(
      'Should be stored.'
    );
    expect(memoryTarget.output[LoggingLevel.INFO]).toHaveLength(1);
    expect(memoryTarget.output[LoggingLevel.INFO][0]).toBe('Should be stored.');
    expect(memoryTarget.output[LoggingLevel.TRACE]).toHaveLength(0);
  });

  it('should skip messages below log level', () => {
    logger.trace('Should be stored.');

    expect(memoryTarget.output[LoggingLevel.TRACE]).toHaveLength(0);
  });

  it('should store objects', () => {
    logger.error({ message: 'Should be stored.' });

    expect(memoryTarget.output[LoggingLevel.ERROR]).toHaveLength(1);
    expect(memoryTarget.output[LoggingLevel.ERROR][0]).toBe(
      `{
  "message": "Should be stored."
}`
    );
  });

  it('should store circular json as object', () => {
    const node: { msg: string; child: unknown } = {
      msg: 'json struct',
      child: null,
    };
    const child = { parent: node };
    node.child = child;

    logger.info(node);

    expect(memoryTarget.output[LoggingLevel.INFO]).toHaveLength(2);
    expect(memoryTarget.output[LoggingLevel.INFO][0]).toBe(
      'Circular object in message.'
    );
    expect(memoryTarget.output[LoggingLevel.INFO][1]).toBe(node);
  });
});
