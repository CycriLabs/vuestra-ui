import { isBatchExecutionRunning } from './batch-execution';

describe('isBatchExecutionRunning', () => {
  it.each(['STARTING', 'STARTED', 'STOPPING'] as const)(
    'counts %s as running',
    status => expect(isBatchExecutionRunning(status)).toBe(true)
  );

  it.each(['STOPPED', 'FAILED', 'COMPLETED', 'ABANDONED'] as const)(
    'counts %s as finished',
    status => expect(isBatchExecutionRunning(status)).toBe(false)
  );

  it('counts an unknown status as finished', () => {
    expect(isBatchExecutionRunning(null)).toBe(false);
  });
});
