export class TagsApi {
  static readonly QUERY_TAGS = '{api}/business/query/accounting/tags';
  static readonly QUERY_TAG = '{api}/business/query/accounting/tags/{id}';
  static readonly QUERY_ENTRY_TAGS =
    '{api}/business/query/accounting/entries/{entryId}/tags';

  static readonly COMMAND_TAGS = '{api}/business/command/accounting/tags';
  static readonly COMMAND_TAG = '{api}/business/command/accounting/tags/{id}';
  static readonly COMMAND_ENTRY_TAGS =
    '{api}/business/command/accounting/entries/{entryId}/tags';
  static readonly COMMAND_DELETE_ENTRY_TAG =
    '{api}/business/command/accounting/entries/{entryId}/tags/{tagId}/delete';
}
