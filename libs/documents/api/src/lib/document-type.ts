/** Predefined classification of a document. */
export type DocumentType =
  | 'CONTRACT'
  | 'INVOICE'
  | 'RECEIPT'
  | 'REPORT'
  | 'CERTIFICATE'
  | 'TECHNICAL_DRAWING'
  | 'CORRESPONDENCE'
  | 'MANUAL'
  | 'OTHER';

export const DOCUMENT_TYPES: readonly DocumentType[] = [
  'CONTRACT',
  'INVOICE',
  'RECEIPT',
  'REPORT',
  'CERTIFICATE',
  'TECHNICAL_DRAWING',
  'CORRESPONDENCE',
  'MANUAL',
  'OTHER',
];
