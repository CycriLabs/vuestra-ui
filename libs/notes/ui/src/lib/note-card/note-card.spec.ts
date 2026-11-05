import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { NoteDto } from '@vuestra/notes/api';
import { NoteCard } from './note-card';

const NOTE: NoteDto = {
  id: '1',
  name: 'My note',
  orderIndex: 0,
  content: null,
  status: 'ACTIVE',
  businessModule: 'ACCOUNTING',
  businessType: 'ACCOUNT_TRANSACTION',
  businessIdentifier: 'tx-1',
  creator: 'user',
  created: '2026-01-01T10:00:00',
  updated: '2026-01-02T10:00:00',
};

describe('NoteCard', () => {
  let fixture: ComponentFixture<NoteCard>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });

    fixture = TestBed.createComponent(NoteCard);
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
  });

  function buttons(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('button'));
  }

  it('should render the note name', () => {
    expect(fixture.nativeElement.textContent).toContain('My note');
  });

  it('should emit edit and delete', () => {
    const edit = vi.fn();
    const remove = vi.fn();
    fixture.componentInstance.edit.subscribe(edit);
    fixture.componentInstance.delete.subscribe(remove);

    const [editButton, deleteButton] = buttons();
    editButton.click();
    deleteButton.click();

    expect(edit).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('should disable the actions', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    expect(buttons().every(button => button.disabled)).toBe(true);
  });
});
