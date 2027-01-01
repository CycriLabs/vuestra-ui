export class AccountsApi {
  static readonly QUERY_ACCOUNTS = '{api}/business/query/accounting/accounts';
  static readonly QUERY_ACCOUNT =
    '{api}/business/query/accounting/accounts/{id}';
  static readonly QUERY_ACCOUNT_ACCESS =
    '{api}/business/query/accounting/accounts/{id}/access';
  static readonly QUERY_ACCOUNT_TRANSACTIONS =
    '{api}/business/query/accounting/accounts/{id}/transactions';
  static readonly QUERY_ACCOUNT_TRANSACTION_DATA =
    '{api}/business/query/accounting/accounts/{id}/transactions/data';
  static readonly QUERY_ACCOUNT_TRANSACTION_RECEIPTS =
    '{api}/business/query/accounting/accounts/{id}/transactions/{transactionId}/receipts';
  static readonly QUERY_ACCOUNT_TRANSACTION_RECEIPT_DOWNLOAD =
    '{api}/business/query/accounting/accounts/{id}/transactions/{transactionId}/receipts/{attachmentId}/download';

  static readonly COMMAND_ACCOUNTS =
    '{api}/business/command/accounting/accounts';
  static readonly COMMAND_ACCOUNT =
    '{api}/business/command/accounting/accounts/{id}';
  static readonly COMMAND_ACCOUNT_ACCESS =
    '{api}/business/command/accounting/accounts/{id}/access';
  static readonly COMMAND_ACCOUNT_ACCESS_OWNER =
    '{api}/business/command/accounting/accounts/{id}/access/owner';
  static readonly COMMAND_ACCOUNT_TRANSACTIONS =
    '{api}/business/command/accounting/accounts/{id}/transactions';
  static readonly COMMAND_ACCOUNT_TRANSACTION =
    '{api}/business/command/accounting/accounts/{id}/transactions/{transactionId}';
  static readonly COMMAND_ACCOUNT_DISCARD_DRAFT_TRANSACTION =
    '{api}/business/command/accounting/accounts/{id}/transactions/discard-draft-transaction';
  static readonly COMMAND_ACCOUNT_APPLY_DRAFT_TRANSACTION =
    '{api}/business/command/accounting/accounts/{id}/transactions/apply-draft-transaction';
  static readonly COMMAND_ACCOUNT_UPDATE_DRAFT_TRANSACTION =
    '{api}/business/command/accounting/accounts/{id}/transactions/update-draft-transaction';
  static readonly COMMAND_ACCOUNT_RECEIPT_TRANSACTIONS =
    '{api}/business/command/accounting/accounts/{id}/transactions/receipt-transaction';
  static readonly COMMAND_ACCOUNT_ATTACH_RECEIPT =
    '{api}/business/command/accounting/accounts/{id}/transactions/attach-receipt';
}
