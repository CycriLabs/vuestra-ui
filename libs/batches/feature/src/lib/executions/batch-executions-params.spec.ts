import { parseSort, toExecutionQueryParams } from './batch-executions-params';

describe('toExecutionQueryParams', () => {
  it('maps the filter, page and sort', () => {
    const from = new Date(2026, 10, 1);
    const to = new Date(2026, 10, 12);

    expect(
      toExecutionQueryParams(
        {
          job: 'exchange-rate-sync',
          status: 'FAILED',
          source: 'SCHEDULED',
          schedule: 'schedule-1',
          started: { start: from, end: to },
        },
        {
          pageIndex: 3,
          pageSize: 10,
          sort: { columnId: 'executionId', direction: 'asc' },
        }
      )
    ).toEqual({
      jobName: 'exchange-rate-sync',
      status: 'FAILED',
      source: 'SCHEDULED',
      scheduleId: 'schedule-1',
      // the local days, the last one included
      createdFrom: new Date(2026, 10, 1).toISOString(),
      createdTo: new Date(2026, 10, 13).toISOString(),
      $top: 10,
      $skip: 20,
      $sort: ['executionId,asc'],
    });
  });

  it('leaves out an empty filter', () => {
    expect(
      toExecutionQueryParams(
        {
          job: null,
          status: null,
          source: null,
          schedule: null,
          started: null,
        },
        {
          pageIndex: 1,
          pageSize: 25,
          sort: null,
        }
      )
    ).toEqual({
      jobName: undefined,
      status: undefined,
      source: undefined,
      scheduleId: undefined,
      createdFrom: undefined,
      createdTo: undefined,
      $top: 25,
      $skip: 0,
      $sort: undefined,
    });
  });
});

describe('parseSort', () => {
  it('accepts the sortable columns', () => {
    expect(parseSort('status,asc')).toEqual({
      columnId: 'status',
      direction: 'asc',
    });
  });

  it.each([null, 'duration,asc', 'status', 'status,up'])('rejects %s', value =>
    expect(parseSort(value)).toBeNull()
  );
});
