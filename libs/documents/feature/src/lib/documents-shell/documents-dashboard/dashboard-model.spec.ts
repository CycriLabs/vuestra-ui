import { DocumentStatisticsDto } from '@vuestra/documents/api';
import { typeShares } from './dashboard-model';

describe('typeShares', () => {
  it('lists the types with documents, most frequent first, relative to the largest', () => {
    const statistics = {
      count: 9,
      totalSize: 0,
      byStatus: {},
      byDocumentType: { CONTRACT: 2, INVOICE: 4, REPORT: 0 },
      unclassified: 3,
    } as DocumentStatisticsDto;

    expect(typeShares(statistics)).toEqual([
      { type: 'INVOICE', count: 4, percentage: 100 },
      { type: 'CONTRACT', count: 2, percentage: 50 },
    ]);
  });

  it('is empty without typed documents', () => {
    expect(
      typeShares({
        count: 0,
        totalSize: 0,
        byStatus: {},
        byDocumentType: {},
        unclassified: 0,
      })
    ).toEqual([]);
  });
});
