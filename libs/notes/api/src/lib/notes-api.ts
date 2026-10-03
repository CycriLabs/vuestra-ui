export class NotesApi {
  static readonly QUERY_NOTES = '{api}/business/query/notes';
  static readonly QUERY_NOTE = '{api}/business/query/notes/{id}';
  static readonly QUERY_ENTITY_NOTES =
    '{api}/business/query/notes/{businessModule}/{businessType}/{businessIdentifier}';

  static readonly COMMAND_NOTES = '{api}/business/command/notes';
  static readonly COMMAND_NOTE = '{api}/business/command/notes/{id}';
}
