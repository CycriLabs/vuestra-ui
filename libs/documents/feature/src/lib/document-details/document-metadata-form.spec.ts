import { TestBed } from '@angular/core/testing';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of } from 'rxjs';
import { DocumentsActions } from '../state/documents-actions';
import { DocumentMetadataForm } from './document-metadata-form';

const EMPTY = { data: [], meta: { totalCount: 0 } };

describe('DocumentMetadataForm', () => {
  const edit = vi.fn();

  async function setup(status = AttachmentStatus.DRAFT) {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        {
          provide: DocumentsApiService,
          useValue: {
            readFolders: () => of(EMPTY),
            readTags: () => of(EMPTY),
          },
        },
        { provide: DocumentsActions, useValue: { edit, pending: () => false } },
      ],
    });
    const fixture = TestBed.createComponent(DocumentMetadataForm);
    fixture.componentRef.setInput('document', stored(status));
    await fixture.whenStable();
    return fixture;
  }

  function stored(status: AttachmentStatus, changes: object = {}) {
    return {
      id: '1',
      displayName: 'Lease',
      description: null,
      documentType: null,
      folderId: null,
      tags: ['home'],
      status,
      updated: '2026-10-01T10:00:00Z',
      ...changes,
    } as unknown as DocumentDto;
  }

  function button(element: HTMLElement, text: string) {
    return [...element.querySelectorAll('button')].find(b =>
      b.textContent?.includes(text)
    ) as HTMLButtonElement;
  }

  it('saves only the changed fields', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;
    const save = button(element, 'documents.details.form.save');
    expect(save.disabled).toBe(true);

    const name = element.querySelector('#document-name') as HTMLInputElement;
    name.value = 'Lease 2026';
    name.dispatchEvent(new Event('input'));
    const description = element.querySelector(
      '#document-description'
    ) as HTMLTextAreaElement;
    description.value = 'Flat';
    description.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(save.disabled).toBe(false);
    save.click();
    await Promise.resolve();

    expect(edit).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }), {
      displayName: 'Lease 2026',
      description: 'Flat',
    });
  });

  it('keeps the edits when only the content has a new version', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;
    const name = element.querySelector('#document-name') as HTMLInputElement;
    name.value = 'Lease 2026';
    name.dispatchEvent(new Event('input'));

    fixture.componentRef.setInput(
      'document',
      stored(AttachmentStatus.DRAFT, {
        version: 2,
        updated: '2026-10-02T10:00:00Z',
      })
    );
    await fixture.whenStable();
    expect(name.value).toBe('Lease 2026');
    expect(button(element, 'documents.details.form.save').disabled).toBe(false);

    fixture.componentRef.setInput(
      'document',
      stored(AttachmentStatus.DRAFT, {
        displayName: 'Lease (signed)',
        updated: '2026-10-03T10:00:00Z',
      })
    );
    await fixture.whenStable();
    expect(name.value).toBe('Lease (signed)');
  });

  it('does not allow changes to a document in the trash', async () => {
    const element = (await setup(AttachmentStatus.DELETED))
      .nativeElement as HTMLElement;

    expect(element.textContent).toContain('documents.details.form.trashed');
    expect(
      (element.querySelector('#document-name') as HTMLInputElement).disabled
    ).toBe(true);
    expect(button(element, 'documents.details.form.save')).toBeUndefined();
  });
});
