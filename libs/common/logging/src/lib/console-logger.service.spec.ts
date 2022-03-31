import { TestBed } from '@angular/core/testing';
import { CURRENT_DATE_FACTORY } from '@eam-js/common/time';
import { ConsoleLogger } from './console-logger.service';
import { Logger } from './logger';
import { LoggingLevel } from './logging-level';
import { LoggingModule } from './logging.module';

describe('ConsoleLogger', () => {
  let originalConsole: Console;

  let logger: ConsoleLogger;
  let consoleLogSpy: jasmine.Spy;

  beforeAll(() => {
    originalConsole = console;
    // eslint-disable-next-line no-console
    console.log = jest.fn();
  });

  afterAll(() => {
    // eslint-disable-next-line no-global-assign
    console = originalConsole;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        LoggingModule.forRoot({
          level: LoggingLevel.debug,
          details: true,
        }),
      ],
      providers: [
        {
          provide: CURRENT_DATE_FACTORY,
          useFactory: () => () => new Date(2000, 1, 1, 12, 35),
        },
      ],
    });

    logger = TestBed.inject(Logger) as ConsoleLogger;
    consoleLogSpy = spyOn(console, 'log');
  });

  it('should not log empty messages', () => {
    logger.info(null);
    logger.info(undefined);
    logger.info('');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
  });

  it('should log messages', () => {
    logger.log('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [log]',
      'color:gray',
      'Should be cached.'
    );
    consoleLogSpy.calls.reset();
  });

  it('should log error messages', () => {
    logger.error('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [error]',
      'color:red',
      'Should be cached.'
    );
    consoleLogSpy.calls.reset();
  });

  it('should log warn messages', () => {
    logger.warn('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [warn]',
      'color:red',
      'Should be cached.'
    );
    consoleLogSpy.calls.reset();
  });

  it('should log debug messages', () => {
    logger.debug('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [debug]',
      'color:teal',
      'Should be cached.'
    );
    consoleLogSpy.calls.reset();
  });

  it('should log info messages', () => {
    logger.info('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [info]',
      'color:gray',
      'Should be cached.'
    );
    consoleLogSpy.calls.reset();
  });

  it('should not log trace messages, log level is higher', () => {
    logger.trace('Should be cached.');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
    consoleLogSpy.calls.reset();
  });

  it('should store circular json as object', () => {
    const node = { msg: 'abc', child: null };
    const child = { parent: node };
    node.child = child as any;

    logger.info(node);

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '%c2000-02-01T12:35:00.000Z [info]',
      'color:gray',
      'Circular object in message.',
      node
    );
    consoleLogSpy.calls.reset();
  });
});
