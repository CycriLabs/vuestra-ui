/**
 * Identifies the business entity a note is attached to, e.g.
 * `{ businessModule: 'ACCOUNTING', businessType: 'ACCOUNT_TRANSACTION', businessIdentifier: '<id>' }`.
 */
export interface NoteBusinessEntity {
  businessModule: string;
  businessType: string;
  businessIdentifier: string;
}
