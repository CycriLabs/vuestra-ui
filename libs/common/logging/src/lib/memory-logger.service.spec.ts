import { TestBed } from '@angular/core/testing';
import { LoggingConfiguration } from './configuration';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';
import { MemoryLogger } from './memory-logger.service';

describe('MemoryLogger', () => {
  let logger: MemoryLogger;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: Logger, useClass: MemoryLogger },
        {
          provide: LoggingConfiguration,
          useValue: {
            level: LoggingLevel.debug,
            details: true,
          },
        },
      ],
    });

    logger = TestBed.inject(Logger) as MemoryLogger;
  });

  it('should not store empty messages', () => {
    logger.info(null);
    logger.info(undefined);
    logger.info('');

    expect(logger.get('info')).toHaveLength(0);
  });

  it('should store log messages', () => {
    logger.log('Should be stored.');
    logger.error('Should be stored.');
    logger.warn('Should be stored.');
    logger.debug('Should be stored.');
    logger.info('Should be stored.');
    logger.trace('Should be stored.');

    expect(logger.get('log')).toHaveLength(1);
    expect(logger.get('log')[0]).toBe('Should be stored.');
    expect(logger.get('error')).toHaveLength(1);
    expect(logger.get('error')[0]).toBe('Should be stored.');
    expect(logger.get('warn')).toHaveLength(1);
    expect(logger.get('warn')[0]).toBe('Should be stored.');
    expect(logger.get('debug')).toHaveLength(1);
    expect(logger.get('debug')[0]).toBe('Should be stored.');
    expect(logger.get('info')).toHaveLength(1);
    expect(logger.get('info')[0]).toBe('Should be stored.');
    expect(logger.get('trace')).toHaveLength(0);
  });

  it('should skip messages below log level', () => {
    logger.trace('Should be stored.');

    expect(logger.get('trace')).toHaveLength(0);
  });

  it('should store objects', () => {
    logger.error({ message: 'Should be stored.' });

    expect(logger.get('error')).toHaveLength(1);
    expect(logger.get('error')[0]).toBe(
      `{
  "message": "Should be stored."
}`
    );
  });

  it('should store circular json as object', () => {
    const node = { msg: 'json struct', child: null };
    const child = { parent: node };
    node.child = child as any;

    logger.info(node);

    expect(logger.get('info')).toHaveLength(2);
    expect(logger.get('info')[0]).toBe('Circular object in message.');
    expect(logger.get('info')[1]).toBe(node);
  });
});
