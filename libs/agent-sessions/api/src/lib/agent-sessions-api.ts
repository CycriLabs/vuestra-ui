export class AgentSessionsApi {
  static readonly QUERY_SESSIONS = '{api}/business/query/agent-sessions';
  static readonly QUERY_SESSION = '{api}/business/query/agent-sessions/{id}';
  static readonly QUERY_FILES =
    '{api}/business/query/agent-sessions/{id}/files';
  static readonly QUERY_FILE =
    '{api}/business/query/agent-sessions/{id}/files/{fileId}';
  static readonly QUERY_ACCESS =
    '{api}/business/query/agent-sessions/{id}/access';

  static readonly COMMAND_SESSION =
    '{api}/business/command/agent-sessions/{id}';
  static readonly COMMAND_ISSUE =
    '{api}/business/command/agent-sessions/{id}/issues/{issueId}';
  static readonly COMMAND_ACCESS =
    '{api}/business/command/agent-sessions/{id}/access';
  static readonly COMMAND_ACCESS_OWNER =
    '{api}/business/command/agent-sessions/{id}/access/owner';
}
