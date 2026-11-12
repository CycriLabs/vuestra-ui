/**
 * Endpoints of the batch management. Open to every logged-in user; queries
 * and commands are served by the orchestrator like other business endpoints.
 */
export class BatchesApi {
  static readonly QUERY_JOBS = '{api}/business/query/batches/jobs';
  static readonly QUERY_JOB = '{api}/business/query/batches/jobs/{jobName}';
  static readonly QUERY_EXECUTIONS = '{api}/business/query/batches/executions';
  static readonly QUERY_EXECUTION =
    '{api}/business/query/batches/executions/{executionId}';
  static readonly QUERY_SCHEDULES = '{api}/business/query/batches/schedules';
  static readonly QUERY_SCHEDULE =
    '{api}/business/query/batches/schedules/{id}';
  static readonly QUERY_NEXT_EXECUTIONS =
    '{api}/business/query/batches/schedules/next-executions';

  static readonly COMMAND_START_JOB =
    '{api}/business/command/batches/jobs/{jobName}/start';
  static readonly COMMAND_STOP_EXECUTION =
    '{api}/business/command/batches/executions/{executionId}/stop';
  static readonly COMMAND_RESTART_EXECUTION =
    '{api}/business/command/batches/executions/{executionId}/restart';
  static readonly COMMAND_SCHEDULES =
    '{api}/business/command/batches/schedules';
  static readonly COMMAND_SCHEDULE =
    '{api}/business/command/batches/schedules/{id}';
  static readonly COMMAND_ENABLE_SCHEDULE =
    '{api}/business/command/batches/schedules/{id}/enable';
  static readonly COMMAND_DISABLE_SCHEDULE =
    '{api}/business/command/batches/schedules/{id}/disable';
  static readonly COMMAND_EXECUTE_SCHEDULE =
    '{api}/business/command/batches/schedules/{id}/execute';
}
