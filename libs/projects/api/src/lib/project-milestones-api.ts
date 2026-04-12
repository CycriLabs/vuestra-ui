export class ProjectMilestonesApi {
  static readonly QUERY_MILESTONES =
    '{api}/business/query/projects/{projectSlug}/milestones';
  static readonly QUERY_MILESTONE =
    '{api}/business/query/projects/{projectSlug}/milestones/{id}';

  static readonly COMMAND_MILESTONES =
    '{api}/business/command/projects/{projectSlug}/milestones';
  static readonly COMMAND_MILESTONE =
    '{api}/business/command/projects/{projectSlug}/milestones/{id}';
}
