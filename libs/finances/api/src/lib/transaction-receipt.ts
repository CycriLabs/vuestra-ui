/** A receipt attached to a transaction. */
export interface TransactionReceiptDto {
  /** ID of the attachment that holds the file. */
  id: string;
  displayName: string;
  originalName?: string | null;
  mimeType: string;
  size: number;
  creator: string;
  created: string;
}
