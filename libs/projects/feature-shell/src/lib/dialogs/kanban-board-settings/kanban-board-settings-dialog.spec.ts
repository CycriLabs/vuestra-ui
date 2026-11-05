import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ApiError } from '@vuestra/core/http';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { WorkflowStateDto } from '@vuestra/projects/api';
import {
  KanbanBoardSettingsDialog,
  KanbanBoardSettingsDialogData,
} from './kanban-board-settings-dialog';
import { KanbanBoardSettings } from './kanban-board-settings-model';

const state = (id: string, position: number): WorkflowStateDto => ({
  id,
  name: id.toUpperCase(),
  position,
  category: 'TODO',
  creator: 'alice',
  created: '2026-10-01T00:00:00',
  updated: '2026-10-01T00:00:00',
});

const STATES = [state('todo', 0), state('doing', 1), state('done', 2)];

const BOARD: KanbanBoardSettings = {
  name: 'Team board',
  description: '',
  filterString: 'assignee:alice',
  visibleStateIds: ['todo', 'doing'],
  swimlanes: [
    {
      id: 'lane-1',
      name: 'Urgent',
      filterString: 'priority:HIGH',
      position: 0,
    },
    { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG', position: 1 },
  ],
  wipLimits: { doing: 3 },
};

describe('KanbanBoardSettingsDialog', () => {
  let fixture: ComponentFixture<KanbanBoardSettingsDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;
  let save: ReturnType<typeof vi.fn>;

  const query = <T extends Element>(selector: string) =>
    element.querySelector<T>(selector);
  const queryAll = <T extends Element>(selector: string) =>
    Array.from(element.querySelectorAll<T>(selector));
  const button = (label: string) =>
    queryAll<HTMLButtonElement>('button').find(
      b =>
        b.textContent?.trim().endsWith(label) ||
        b.getAttribute('aria-label') === label
    ) as HTMLButtonElement;
  const type = async (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const submit = async () => {
    query<HTMLFormElement>('form')?.dispatchEvent(
      new Event('submit', { cancelable: true })
    );
    await fixture.whenStable();
  };
  const boardFilter = () =>
    query<HTMLInputElement>('#board-filter') as HTMLInputElement;
  const swimlaneInputs = () =>
    queryAll<HTMLInputElement>('input[aria-label="Swimlane name"]');

  const setup = async (
    data: Omit<KanbanBoardSettingsDialogData, 'save'>,
    saved: () => Promise<unknown> = () => Promise.resolve()
  ) => {
    close = vi.fn();
    save = vi.fn(saved);
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              projects: {
                kanbanBoardSettingsDialog: {
                  createTitle: 'Create board',
                  editTitle: 'Edit board',
                  boardFilter: 'Board filter',
                  wipLimitOf: 'WIP limit of {{column}}',
                  noVisibleColumn: 'Show a column',
                  swimlaneName: 'Swimlane name',
                  filterString: 'Filter',
                  removeSwimlane: 'Remove swimlane',
                  addSwimlane: 'Add swimlane',
                  cancel: 'Cancel',
                  create: 'Create',
                  save: 'Save',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { ...data, save } },
      ],
    });
    fixture = TestBed.createComponent(KanbanBoardSettingsDialog);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
  };

  afterEach(() => element.remove());

  it('creates a board showing all states', async () => {
    await setup({ states: STATES });

    expect(element.textContent).toContain('Create board');
    await type(queryAll<HTMLInputElement>('#board-name')[0], 'New board');
    await type(boardFilter(), ' type:BUG ');
    await type(
      queryAll<HTMLInputElement>('input[aria-label="WIP limit of DONE"]')[0],
      '4'
    );
    await submit();

    const settings = {
      name: 'New board',
      description: '',
      filterString: 'type:BUG',
      visibleStateIds: [],
      swimlanes: [],
      wipLimits: { done: 4 },
    };
    expect(save).toHaveBeenCalledWith(settings);
    expect(close).toHaveBeenCalledWith(settings);
  });

  it('stays open and shows the error if saving fails', async () => {
    await setup({ states: STATES, board: BOARD }, () =>
      Promise.reject(new ApiError('Invalid swimlane filter', 400))
    );

    await submit();

    expect(save).toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(query('vx-notification-box')?.textContent).toContain(
      'Invalid swimlane filter'
    );
  });

  it('shows the error of an invalid board filter', async () => {
    await setup({ states: STATES, board: BOARD }, () =>
      Promise.reject(new ApiError('Invalid filter', 400))
    );

    await type(boardFilter(), 'unknown:x');
    await submit();

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ filterString: 'unknown:x' })
    );
    expect(close).not.toHaveBeenCalled();
    expect(query('vx-notification-box')?.textContent).toContain(
      'Invalid filter'
    );
  });

  it('removes the board filter if it is cleared', async () => {
    await setup({ states: STATES, board: BOARD });

    expect(boardFilter().value).toBe('assignee:alice');
    await type(boardFilter(), '');
    await submit();

    expect(close).toHaveBeenCalledWith({ ...BOARD, filterString: '' });
  });

  it('does not close without a name', async () => {
    await setup({ states: STATES });

    await submit();

    expect(save).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it('edits the visible states and swimlanes of a board', async () => {
    await setup({ states: STATES, board: BOARD });

    expect(element.textContent).toContain('Edit board');
    expect(
      queryAll<HTMLInputElement>('vx-checkbox input').map(c => c.checked)
    ).toEqual([true, true, false]);
    expect(swimlaneInputs().map(input => input.value)).toEqual([
      'Urgent',
      'Bugs',
    ]);

    queryAll<HTMLInputElement>('vx-checkbox input')[2].click();
    button('Remove swimlane').click();
    button('Add swimlane').click();
    await fixture.whenStable();
    await type(swimlaneInputs()[1], 'Bob');
    await type(
      queryAll<HTMLInputElement>('input[aria-label="Filter"]')[1],
      'assignee:bob'
    );
    await submit();

    expect(close).toHaveBeenCalledWith({
      ...BOARD,
      visibleStateIds: [],
      swimlanes: [
        { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG', position: 0 },
        { name: 'Bob', filterString: 'assignee:bob', position: 1 },
      ],
    });
  });

  it('reorders swimlanes by drag and drop', async () => {
    await setup({ states: STATES, board: BOARD });

    fixture.componentInstance['onReorder']({
      previousIndex: 1,
      currentIndex: 0,
    } as CdkDragDrop<unknown>);
    await fixture.whenStable();

    expect(swimlaneInputs().map(input => input.value)).toEqual([
      'Bugs',
      'Urgent',
    ]);
    await submit();
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({
        swimlanes: [
          { id: 'lane-2', name: 'Bugs', filterString: 'type:BUG', position: 0 },
          {
            id: 'lane-1',
            name: 'Urgent',
            filterString: 'priority:HIGH',
            position: 1,
          },
        ],
      })
    );
  });

  it('requires at least one visible column', async () => {
    await setup({ states: STATES, board: BOARD });

    const checkboxes = queryAll<HTMLInputElement>('vx-checkbox input');
    checkboxes[0].click();
    checkboxes[1].click();
    await fixture.whenStable();

    expect(query('vx-error')?.textContent).toContain('Show a column');
    expect(
      query<HTMLInputElement>('input[aria-label="WIP limit of DOING"]')
        ?.disabled
    ).toBe(true);
    await submit();
    expect(close).not.toHaveBeenCalled();
  });

  it('closes without settings when cancelled', async () => {
    await setup({ states: STATES, board: BOARD });

    button('Cancel').click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
