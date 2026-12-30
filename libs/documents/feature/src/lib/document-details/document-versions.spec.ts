import { TestBed } from '@angular/core/testing';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of } from 'rxjs';
import { DocumentsActions } from '../state/documents-actions';
import { DocumentVersions } from './document-versions';

describe('DocumentVersions', () => {
  const actions = {
    download: vi.fn(),
    downloadVersion: vi.fn(),
    uploadVersion: vi.fn(),
    restoreVersion: vi.fn(),
    pending: () => false,
  };
  const previous = {
    id: 'v1',
    version: 1,
    originalName: 'lease-draft.pdf',
    size: 2048,
    creator: 'alice',
    created: '2026-09-01T10:00:00Z',
  };
  const document = {
    id: '1',
    version: 2,
    originalName: 'lease.pdf',
    size: 4096,
    status: AttachmentStatus.PUBLISHED,
    updated: '2026-10-01T10:00:00Z',
  } as unknown as DocumentDto;

  async function setup(status = AttachmentStatus.PUBLISHED) {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: DocumentsApiService,
          useValue: {
            readVersions: () =>
              of({ data: [previous], meta: { totalCount: 1 } }),
          },
        },
        { provide: DocumentsActions, useValue: actions },
      ],
    });
    const fixture = TestBed.createComponent(DocumentVersions);
    fixture.componentRef.setInput('document', { ...document, status });
    const element = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.textContent).toContain('lease-draft.pdf');
    });
    return element;
  }

  function button(element: HTMLElement, label: string) {
    return [...element.querySelectorAll('button')].find(
      b =>
        b.getAttribute('aria-label')?.includes(label) ||
        b.textContent?.includes(label)
    ) as HTMLButtonElement;
  }

  it('lists the current and the previous versions', async () => {
    const element = await setup();
    const items = [...element.querySelectorAll('li')].map(li =>
      li.textContent?.replace(/\s+/g, ' ')
    );

    expect(items).toHaveLength(2);
    expect(items[0]).toContain('v2');
    expect(items[0]).toContain('lease.pdf');
    expect(items[1]).toContain('v1');
    expect(items[1]).toContain('alice');
  });

  it('downloads a previous version and uploads a new one', async () => {
    const element = await setup();

    button(element, 'versions.download').click();
    expect(actions.download).toHaveBeenCalled();
    const previousItem = element.querySelectorAll('li')[1];
    button(previousItem, 'versions.download').click();
    expect(actions.downloadVersion).toHaveBeenCalledWith(
      expect.objectContaining({ id: '1' }),
      previous
    );
    button(element, 'versions.upload').click();
    expect(actions.uploadVersion).toHaveBeenCalled();
  });

  it('restores a previous version, but not the current one', async () => {
    const element = await setup();
    const [current, previousItem] = element.querySelectorAll('li');

    expect(button(current, 'versions.restore')).toBeUndefined();
    button(previousItem, 'versions.restore').click();
    expect(actions.restoreVersion).toHaveBeenCalledWith(
      expect.objectContaining({ id: '1' }),
      previous
    );
  });

  it('allows no new version of a document in the trash', async () => {
    const element = await setup(AttachmentStatus.DELETED);

    expect(button(element, 'versions.upload')).toBeUndefined();
    expect(button(element, 'versions.restore')).toBeUndefined();
    expect(button(element, 'versions.download')).toBeDefined();
  });
});
