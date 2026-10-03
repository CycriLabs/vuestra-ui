import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { NoteDto } from '@eam-js/notes/api';
import { of } from 'rxjs';
import { EntityNotes } from './entity-notes';

const QUERY_URL =
  'https://api.cycrilabs.com/api/business/query/notes/ACCOUNTING/ACCOUNT_TRANSACTION/tx-1';
const COMMAND_URL = 'https://api.cycrilabs.com/api/business/command/notes';

function note(id: string, orderIndex: number): NoteDto {
  return {
    id,
    name: `Note ${id}`,
    orderIndex,
    content: null,
    status: 'ACTIVE',
    businessModule: 'ACCOUNTING',
    businessType: 'ACCOUNT_TRANSACTION',
    businessIdentifier: 'tx-1',
    creator: 'user',
    created: '2026-01-01T10:00:00',
    updated: '2026-01-01T10:00:00',
  };
}

describe('EntityNotes', () => {
  let fixture: ComponentFixture<EntityNotes>;
  let httpController: HttpTestingController;
  let confirm: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    confirm = vi.fn(() => of(true));

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(EntityNotes, { set: { providers: [] } });

    httpController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(EntityNotes);
    fixture.componentRef.setInput('businessModule', 'ACCOUNTING');
    fixture.componentRef.setInput('businessType', 'ACCOUNT_TRANSACTION');
    fixture.componentRef.setInput('businessIdentifier', 'tx-1');
    await fixture.whenStable();
  });

  afterEach(() => {
    httpController.verify();
  });

  async function flushNotes(notes: NoteDto[]) {
    const request = await vi.waitFor(() =>
      httpController.expectOne({ method: 'GET', url: QUERY_URL })
    );
    request.flush({ data: notes, meta: {} });
    await settle();
  }

  /** Waits for TanStack Query to process all responses and re-renders. */
  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => {
      expect(queryClient.isFetching() + queryClient.isMutating()).toBe(0);
    });
    await fixture.whenStable();
  }

  function query<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  it('should render the notes of the entity', async () => {
    await flushNotes([note('1', 0), note('2', 1)]);

    expect(query('note-card')).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('Note 2');
  });

  it('should show an empty state without notes', async () => {
    await flushNotes([]);

    expect(query('note-card')).toHaveLength(0);
    expect(query('eamx-empty-state')).toHaveLength(1);
  });

  it('should create a note attached to the entity', async () => {
    await flushNotes([note('1', 0), note('2', 3)]);

    query<HTMLButtonElement>('button')[0].click();
    await fixture.whenStable();

    const nameInput = query<HTMLInputElement>('note-form #note-name')[0];
    nameInput.value = 'Created';
    nameInput.dispatchEvent(new Event('input'));
    query('note-form form')[0].dispatchEvent(
      new Event('submit', { cancelable: true })
    );

    const request = await vi.waitFor(() =>
      httpController.expectOne({ method: 'POST', url: COMMAND_URL })
    );
    expect(request.request.body).toEqual({
      data: {
        businessModule: 'ACCOUNTING',
        businessType: 'ACCOUNT_TRANSACTION',
        businessIdentifier: 'tx-1',
        name: 'Created',
        content: '',
        orderIndex: 4,
        status: 'ACTIVE',
      },
      metadata: {},
    });
    request.flush({ data: note('3', 4), metadata: {} });

    await flushNotes([note('1', 0), note('2', 3), note('3', 4)]);

    expect(query('note-form')).toHaveLength(0);
    expect(query('note-card')).toHaveLength(3);
  });

  it('should delete a note after confirmation', async () => {
    await flushNotes([note('1', 0)]);

    const deleteButton = query<HTMLButtonElement>('note-card button')[1];
    deleteButton.click();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ params: { name: 'Note 1' } })
    );

    const request = await vi.waitFor(() =>
      httpController.expectOne({ method: 'DELETE', url: `${COMMAND_URL}/1` })
    );
    request.flush(null);

    await flushNotes([]);

    expect(query('note-card')).toHaveLength(0);
  });
});
