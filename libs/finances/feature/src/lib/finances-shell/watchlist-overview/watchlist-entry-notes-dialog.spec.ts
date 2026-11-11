import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import en from '../../../i18n/en.json';
import {
  WatchlistEntryNotesDialog,
  WatchlistEntryNotesDialogData,
} from './watchlist-entry-notes-dialog';

describe('WatchlistEntryNotesDialog', () => {
  let fixture: ComponentFixture<WatchlistEntryNotesDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const textarea = () =>
    element.querySelector('textarea') as HTMLTextAreaElement;
  const length = () =>
    element.querySelector('[data-test="note-length"]')?.textContent?.trim();
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;
  const type = async (value: string) => {
    textarea().value = value;
    textarea().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const save = async () => {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  async function open(notes: string | null) {
    TestBed.overrideProvider(DIALOG_DATA, {
      useValue: {
        name: 'SAP SE',
        ticker: 'SAP',
        notes,
      } satisfies WatchlistEntryNotesDialogData,
    });
    fixture = TestBed.createComponent(WatchlistEntryNotesDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        WatchlistEntryNotesDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: DialogRef, useValue: { close } }],
    }).compileComponents();
  });

  it('shows the current note with its length', async () => {
    await open('Buy below 200 €');

    expect(element.textContent).toContain('Note on SAP');
    expect(textarea().value).toBe('Buy below 200 €');
    expect(length()).toBe('15 / 2000');
  });

  it('closes with the trimmed note and keeps its line breaks', async () => {
    await open(null);
    await type('  Buy below 200 €.\nWait for the Q3 earnings.  \n');

    await save();

    expect(close).toHaveBeenCalledWith({
      notes: 'Buy below 200 €.\nWait for the Q3 earnings.',
    });
  });

  it('closes with no note for a blank one', async () => {
    await open('Buy below 200 €');
    await type('  \n ');

    await save();

    expect(close).toHaveBeenCalledWith({ notes: null });
  });

  it('clears the note', async () => {
    await open('Buy below 200 €');

    button('Clear').click();
    await fixture.whenStable();

    expect(textarea().value).toBe('');
    expect(length()).toBe('0 / 2000');
    expect(button('Clear').disabled).toBe(true);
    await save();
    expect(close).toHaveBeenCalledWith({ notes: null });
  });

  it('rejects a note longer than 2,000 characters', async () => {
    await open(null);
    await type('a'.repeat(2001));

    await save();

    expect(close).not.toHaveBeenCalled();
    expect(length()).toBe('2001 / 2000');
    expect(textarea().getAttribute('aria-invalid')).toBe('true');
  });

  it('closes with nothing when cancelled', async () => {
    await open('Buy below 200 €');

    button('Cancel').click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
