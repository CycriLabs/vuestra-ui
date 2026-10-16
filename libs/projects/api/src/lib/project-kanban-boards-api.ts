export class ProjectKanbanBoardsApi {
  static readonly QUERY_KANBAN_BOARDS =
    '{api}/business/query/projects/{projectSlug}/kanban-boards';
  static readonly QUERY_KANBAN_BOARD =
    '{api}/business/query/projects/{projectSlug}/kanban-boards/{id}';
  static readonly QUERY_KANBAN_BOARD_ISSUES =
    '{api}/business/query/projects/{projectSlug}/kanban-boards/{id}/issues';

  static readonly COMMAND_KANBAN_BOARDS =
    '{api}/business/command/projects/{projectSlug}/kanban-boards';
  static readonly COMMAND_KANBAN_BOARD =
    '{api}/business/command/projects/{projectSlug}/kanban-boards/{id}';
}
