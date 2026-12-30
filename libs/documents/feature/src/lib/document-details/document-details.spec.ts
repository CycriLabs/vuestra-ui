import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttachmentStatus } from '@vuestra/attachments/api';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of } from 'rxjs';
import { DocumentsActions } from '../state/documents-actions';
import { DocumentDetails } from './document-details';

const EMPTY = { data: [], meta: { totalCount: 0 } };

describe('DocumentDetails', () => {
  const actions = { download: vi.fn(), pending: () => false };
  const lease = {
    id: '1',
    displayName: 'Lease',
    originalName: 'lease.pdf',
    fileType: 'application/pdf',
    size: 4096,
    status: AttachmentStatus.PUBLISHED,
    version: 2,
    tags: [],
    contentHash: 'abc',
    created: '2026-09-01T10:00:00Z',
    updated: '2026-10-01T10:00:00Z',
  } as unknown as DocumentDto;
  const copy = { ...lease, id: '2', displayName: 'Lease (copy)' };

  async function setup() {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        // the i18n scopes of child components read the languages
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: DocumentsApiService,
          useValue: {
            read: () => of({ data: [lease, copy], meta: { totalCount: 2 } }),
            readFolders: () => of(EMPTY),
            readTags: () => of(EMPTY),
            readVersions: () => of(EMPTY),
          },
        },
        { provide: DocumentsActions, useValue: actions },
      ],
    });
    const fixture = TestBed.createComponent(DocumentDetails);
    fixture.componentRef.setInput('document', lease);
    const element = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.textContent).toContain('Lease (copy)');
    });
    return { fixture, element };
  }

  it('shows the document with its file and other documents with the same content', async () => {
    const { element } = await setup();

    expect(element.querySelector('h2')?.textContent).toContain('Lease');
    expect(element.textContent).toContain('lease.pdf');
    expect(element.querySelector('a')?.textContent).toContain('Lease (copy)');
  });

  it('downloads the document', async () => {
    const { element } = await setup();

    [...element.querySelectorAll('button')]
      .find(b => b.textContent?.includes('details.download'))
      ?.click();

    expect(actions.download).toHaveBeenCalledWith(lease);
  });

  it('keeps the shown tab until another document is opened', async () => {
    const { fixture, element } = await setup();
    const selected = () =>
      element.querySelector('[role="tab"][aria-selected="true"]')?.textContent;

    [...element.querySelectorAll<HTMLElement>('[role="tab"]')]
      .find(tab => tab.textContent?.includes('tabs.versions'))
      ?.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.querySelector('document-versions')).not.toBeNull();
    });
    fixture.componentRef.setInput('document', { ...lease, version: 3 });
    fixture.detectChanges();
    expect(selected()).toContain('tabs.versions');

    fixture.componentRef.setInput('document', copy);
    fixture.detectChanges();
    expect(selected()).toContain('tabs.details');
  });
});
