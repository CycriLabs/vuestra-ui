import { DocumentDto } from '@vuestra/documents/api';
import { documentChanges, documentFormValue } from './document-changes';

describe('documentChanges', () => {
  const document = {
    id: '1',
    displayName: 'Lease',
    description: 'Flat in Berlin',
    documentType: 'CONTRACT',
    folderId: 'f1',
    tags: ['home', 'berlin'],
  } as DocumentDto;

  it('is empty without changes', () => {
    const value = documentFormValue(document);
    expect(
      documentChanges(document, { ...value, tags: ['berlin', 'home'] })
    ).toEqual({});
  });

  it('contains the changed fields only', () => {
    expect(
      documentChanges(document, {
        ...documentFormValue(document),
        displayName: ' Lease 2026 ',
        tags: ['home', 'lease'],
      })
    ).toEqual({ displayName: 'Lease 2026', tags: ['home', 'lease'] });
  });

  it('keeps the name when it is emptied', () => {
    expect(
      documentChanges(document, {
        ...documentFormValue(document),
        displayName: '  ',
      })
    ).toEqual({});
  });

  it('clears the description, type and folder', () => {
    expect(
      documentChanges(document, {
        ...documentFormValue(document),
        description: '',
        documentType: null,
        folderId: null,
      })
    ).toEqual({ description: '', clearDocumentType: true, clearFolder: true });
  });

  it('sets the type and folder of an unclassified document', () => {
    const unfiled = { ...document, documentType: null, folderId: null };
    expect(
      documentChanges(unfiled, {
        ...documentFormValue(unfiled),
        documentType: 'INVOICE',
        folderId: 'f2',
      })
    ).toEqual({ documentType: 'INVOICE', folderId: 'f2' });
  });
});
