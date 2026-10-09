export class NotesApi {
  static readonly QUERY_NOTES = '{api}/business/query/notes';
  static readonly QUERY_NOTE = '{api}/business/query/notes/{id}';
  static readonly QUERY_ENTITY_NOTES =
    '{api}/business/query/notes/{businessModule}/{businessType}/{businessIdentifier}';
  static readonly QUERY_SUMMARIES = '{api}/business/query/notes/summaries';
  static readonly QUERY_RECENT = '{api}/business/query/notes/recent';
  static readonly QUERY_TAGS = '{api}/business/query/notes/tags';
  static readonly QUERY_BACKLINKS = '{api}/business/query/notes/{id}/backlinks';
  static readonly QUERY_VERSIONS = '{api}/business/query/notes/{id}/versions';
  static readonly QUERY_VERSION =
    '{api}/business/query/notes/{id}/versions/{versionId}';
  static readonly QUERY_ASSETS = '{api}/business/query/notes/{id}/assets';
  static readonly QUERY_ASSET_DOWNLOAD =
    '{api}/business/query/notes/assets/{assetId}/download';

  static readonly COMMAND_NOTES = '{api}/business/command/notes';
  static readonly COMMAND_NOTE = '{api}/business/command/notes/{id}';
  static readonly COMMAND_VISIT = '{api}/business/command/notes/{id}/visit';
  static readonly COMMAND_VERSIONS =
    '{api}/business/command/notes/{id}/versions';
  static readonly COMMAND_RESTORE_VERSION =
    '{api}/business/command/notes/{id}/versions/{versionId}/restore';
  static readonly COMMAND_ASSETS = '{api}/business/command/notes/{id}/assets';

  static readonly QUERY_NOTEBOOKS = '{api}/business/query/notebooks';
  static readonly COMMAND_NOTEBOOKS = '{api}/business/command/notebooks';
  static readonly COMMAND_NOTEBOOK = '{api}/business/command/notebooks/{id}';
}
