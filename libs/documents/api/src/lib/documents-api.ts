export class DocumentsApi {
  static readonly QUERY_DOCUMENTS = '{api}/business/query/documents';
  static readonly QUERY_DOCUMENT = '{api}/business/query/documents/{id}';
  static readonly QUERY_DOWNLOAD =
    '{api}/business/query/documents/{id}/download';
  static readonly QUERY_VERSIONS =
    '{api}/business/query/documents/{id}/versions';
  static readonly QUERY_VERSION_DOWNLOAD =
    '{api}/business/query/documents/{id}/versions/{version}/download';
  static readonly QUERY_TAGS = '{api}/business/query/documents/tags';
  static readonly QUERY_FOLDERS = '{api}/business/query/documents/folders';
  static readonly QUERY_STATISTICS =
    '{api}/business/query/documents/statistics';

  static readonly COMMAND_UPLOAD_DOCUMENT =
    '{api}/business/command/documents/upload';
  static readonly COMMAND_DOCUMENT = '{api}/business/command/documents/{id}';
  static readonly COMMAND_VERSIONS =
    '{api}/business/command/documents/{id}/versions';
  static readonly COMMAND_VERSION_RESTORE =
    '{api}/business/command/documents/{id}/versions/{version}/restore';
  static readonly COMMAND_FOLDERS = '{api}/business/command/documents/folders';
  static readonly COMMAND_FOLDER =
    '{api}/business/command/documents/folders/{id}';
}
