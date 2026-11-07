import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import en from '../../../i18n/en.json';
import { TEST_TEAMS } from '../../testing/test-data';
import { TeamDialog, TeamDialogData } from './team-dialog';

describe('TeamDialog', () => {
  let fixture: ComponentFixture<TeamDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const control = (id: string) =>
    element.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `#team-${id}`
    )!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function create(data: TeamDialogData) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        TeamDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function enter(id: string, value: string) {
    control(id).value = value;
    control(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  it('creates a team with a trimmed name and without description', async () => {
    await create({});
    expect(text()).toContain('Create Team');

    await enter('name', ' Marketing ');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'Marketing',
      description: null,
    });
  });

  it('requires a name', async () => {
    await create({});

    await submit();

    expect(close).not.toHaveBeenCalled();
  });

  it('edits the name and description of a team', async () => {
    await create({ team: TEST_TEAMS[0] });
    expect(text()).toContain('Edit Team');
    expect(control('name').value).toBe('Marketing');
    expect(control('description').value).toBe('Campaigns and events');

    await enter('description', 'Brand');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'Marketing',
      description: 'Brand',
    });
  });

  it('closes without values on cancel', async () => {
    await create({});

    Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Cancel')
      ?.click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
