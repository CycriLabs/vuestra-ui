import { AttachmentStatus } from '@vuestra/attachments/api';
import {
  DOCUMENT_TYPES,
  DocumentStatisticsDto,
  DocumentType,
} from '@vuestra/documents/api';
import { DocumentsView } from '../../model/documents-params';

export interface TypeShare {
  type: DocumentType;
  count: number;
  /** Share of the largest type, in percent, for the bar width. */
  percentage: number;
}

/** The document types with documents, most frequent first. */
export function typeShares(statistics: DocumentStatisticsDto): TypeShare[] {
  const counts = DOCUMENT_TYPES.map(type => ({
    type,
    count: statistics.byDocumentType[type] ?? 0,
  })).filter(({ count }) => count > 0);
  const max = Math.max(statistics.unclassified, ...counts.map(c => c.count));
  return counts
    .sort((a, b) => b.count - a.count)
    .map(share => ({
      ...share,
      percentage: max ? Math.round((share.count / max) * 100) : 0,
    }));
}

/** The statuses shown on the dashboard with the view that lists them. */
export const STATUS_VIEWS: { status: AttachmentStatus; view: DocumentsView }[] =
  [
    { status: AttachmentStatus.DRAFT, view: 'drafts' },
    { status: AttachmentStatus.PUBLISHED, view: 'published' },
    { status: AttachmentStatus.ARCHIVED, view: 'archived' },
    { status: AttachmentStatus.RECOVERED, view: 'restored' },
    { status: AttachmentStatus.DELETED, view: 'trash' },
  ];
