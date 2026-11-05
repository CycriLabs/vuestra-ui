import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of } from 'rxjs';
import { DocumentsActions } from '../../state/documents-actions';
import { DocumentsDashboard } from './documents-dashboard';

describe('DocumentsDashboard', () => {
  const read = vi.fn();
  const actions = { upload: vi.fn() };

  async function setup(count: number) {
    vi.clearAllMocks();
    read.mockReturnValue(
      of({
        data: [
          {
            id: '1',
            displayName: 'Lease',
            fileType: 'application/pdf',
            status: AttachmentStatus.PUBLISHED,
            updated: '2026-10-01T10:00:00Z',
          },
        ],
        meta: { totalCount: 1 },
      })
    );
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: DocumentsApiService,
          useValue: {
            read,
            readStatistics: () =>
              of({
                count,
                totalSize: 2048,
                byStatus: { DRAFT: 2, PUBLISHED: count - 2 },
                byDocumentType: { INVOICE: 3 },
                unclassified: count - 3,
              }),
          },
        },
        { provide: DocumentsActions, useValue: actions },
      ],
    });
    const fixture = TestBed.createComponent(DocumentsDashboard);
    const element = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.querySelector('vx-stats')).not.toBeNull();
    });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.querySelector('vx-skeleton')).toBeNull();
    });
    return element;
  }

  it('shows the statistics and the recently changed documents', async () => {
    const element = await setup(5);

    expect(element.querySelector('vx-stats')?.textContent).toContain('2 KB');
    expect(element.textContent).toContain('Lease');
    expect(read).toHaveBeenCalledWith(
      expect.objectContaining({ $top: 8, $sort: ['updated,desc'] })
    );
    expect(element.textContent).toContain('types.INVOICE');
  });

  it('links the documents without type', async () => {
    const element = await setup(5);

    const link = [...element.querySelectorAll('a')].find(a =>
      a.textContent?.includes('overview.unclassified')
    );
    expect(link?.getAttribute('href')).toContain('type=unclassified');
  });

  it('offers an upload when there are no documents', async () => {
    const element = await setup(0);

    expect(element.querySelector('vx-empty-state')).not.toBeNull();
    [...element.querySelectorAll('vx-empty-state button')][0].dispatchEvent(
      new Event('click')
    );
    expect(actions.upload).toHaveBeenCalled();
  });
});
