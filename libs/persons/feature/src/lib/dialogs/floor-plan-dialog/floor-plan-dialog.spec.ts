import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DAYS_OF_WEEK } from '@vuestra/persons/api';
import en from '../../../i18n/en.json';
import { testFloorPlans } from '../../testing/test-floor-plans';
import { FloorPlanDialog, FloorPlanDialogData } from './floor-plan-dialog';

const TEAMS = [
  { id: 'team-marketing', name: 'Marketing' },
  { id: 'team-sales', name: 'Sales' },
];

describe('FloorPlanDialog', () => {
  let fixture: ComponentFixture<FloorPlanDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#floor-plan-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const weekday = (label: string) =>
    element.querySelector<HTMLElement>(
      `#floor-plan-weekdays [aria-label="${label}"]`
    )!;

  async function create(data: FloorPlanDialogData | null) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        FloorPlanDialog,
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

    fixture = TestBed.createComponent(FloorPlanDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function enter(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  it('creates a floor plan with name and building', async () => {
    await create(null);
    expect(text()).toContain('Create Floor Plan');

    await enter('name', ' HQ 2nd floor ');
    await enter('building', 'Main building');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'HQ 2nd floor',
      building: 'Main building',
      bookableWeekdays: [...DAYS_OF_WEEK],
      capacityPercent: 100,
      opensAt: '07:00',
      closesAt: '20:00',
    });
  });

  it('limits the bookable weekdays and caps the capacity', async () => {
    await create(null);

    await enter('name', 'HQ');
    await enter('building', 'Main building');
    weekday('Saturday').click();
    weekday('Sunday').click();
    await enter('capacity', '50');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'HQ',
      building: 'Main building',
      bookableWeekdays: [
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
      ],
      capacityPercent: 50,
      opensAt: '07:00',
      closesAt: '20:00',
    });
  });

  it('requires a weekday and a capacity between 1 and 100', async () => {
    await create(null);

    await enter('name', 'HQ');
    await enter('building', 'Main building');
    for (const day of [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ]) {
      weekday(day).click();
    }
    await enter('capacity', '120');
    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(text()).toContain('Select at least one weekday.');
    expect(input('capacity').getAttribute('aria-invalid')).toBe('true');
  });

  it('requires name and building', async () => {
    await create(null);

    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('building').getAttribute('aria-invalid')).toBe('true');
  });

  it('prefills a floor plan to edit', async () => {
    await create({
      floorPlan: {
        ...testFloorPlans('org-1')[0],
        bookableWeekdays: ['MONDAY', 'FRIDAY'],
        capacityPercent: 40,
      },
    });
    expect(text()).toContain('Edit Floor Plan');
    expect(input('capacity').value).toBe('40');
    expect(weekday('Monday').getAttribute('aria-checked')).toBe('true');
    expect(weekday('Tuesday').getAttribute('aria-checked')).toBe('false');
    expect(input('name').value).toBe(testFloorPlans('org-1')[0].name);

    await enter('name', 'HQ second floor');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'HQ second floor',
      building: testFloorPlans('org-1')[0].building,
      bookableWeekdays: ['MONDAY', 'FRIDAY'],
      capacityPercent: 40,
      opensAt: '08:00',
      closesAt: '18:00',
      teamIds: [],
      hiddenFromOthers: false,
    });
  });

  it('offers no team restriction for new floor plans', async () => {
    await create({ teams: TEAMS });

    expect(element.querySelector('#floor-plan-teams')).toBeNull();
    expect(element.querySelector('#floor-plan-hidden')).toBeNull();
  });

  it('restricts a floor plan to teams and hides it from others', async () => {
    await create({
      floorPlan: {
        ...testFloorPlans('org-1')[0],
        teamIds: ['team-marketing'],
        hiddenFromOthers: false,
      },
      teams: TEAMS,
    });
    expect(text()).toContain('Bookable for');
    expect(text()).toContain('Marketing');

    element
      .querySelector<HTMLElement>(
        '#floor-plan-hidden button, #floor-plan-hidden'
      )
      ?.click();
    await fixture.whenStable();
    await submit();

    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({
        teamIds: ['team-marketing'],
        hiddenFromOthers: true,
      })
    );
  });

  it('only hides floor plans restricted to teams', async () => {
    await create({
      floorPlan: { ...testFloorPlans('org-1')[0], hiddenFromOthers: true },
      teams: TEAMS,
    });

    await submit();

    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ teamIds: [], hiddenFromOthers: false })
    );
  });

  it('closes with null on cancel', async () => {
    await create(null);

    element.querySelector<HTMLButtonElement>('button[type="button"]')!.click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
