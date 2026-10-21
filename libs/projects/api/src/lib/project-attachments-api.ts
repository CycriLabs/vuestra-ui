export class ProjectAttachmentsApi {
  static readonly QUERY_ATTACHMENTS =
    '{api}/business/query/projects/{projectSlug}/attachments';
  static readonly QUERY_DOWNLOAD =
    '{api}/business/query/projects/{projectSlug}/attachments/{id}/download';
  static readonly QUERY_ISSUE_ATTACHMENTS =
    '{api}/business/query/projects/{projectSlug}/issues/{businessId}/attachments';
  static readonly QUERY_ISSUE_DOWNLOAD =
    '{api}/business/query/projects/{projectSlug}/issues/{businessId}/attachments/{id}/download';

  static readonly COMMAND_ATTACHMENTS =
    '{api}/business/command/projects/{projectSlug}/attachments';
  static readonly COMMAND_ATTACHMENT =
    '{api}/business/command/projects/{projectSlug}/attachments/{id}';
  static readonly COMMAND_ISSUE_ATTACHMENTS =
    '{api}/business/command/projects/{projectSlug}/issues/{businessId}/attachments';
  static readonly COMMAND_ISSUE_ATTACHMENT =
    '{api}/business/command/projects/{projectSlug}/issues/{businessId}/attachments/{id}';
}
