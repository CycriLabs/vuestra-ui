import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import en from '../../../i18n/en.json';
import { mockFloorPlans } from '../../floor-plans/mock-floor-plans';
import { FloorPlanDialog, FloorPlanDialogData } from './floor-plan-dialog';

describe('FloorPlanDialog', () => {
  let fixture: ComponentFixture<FloorPlanDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#floor-plan-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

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
    });
  });

  it('requires name and building', async () => {
    await create(null);

    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('building').getAttribute('aria-invalid')).toBe('true');
  });

  it('prefills a floor plan to rename', async () => {
    await create({ floorPlan: mockFloorPlans('org-1')[0] });
    expect(text()).toContain('Rename Floor Plan');
    expect(input('name').value).toBe(mockFloorPlans('org-1')[0].name);

    await enter('name', 'HQ second floor');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'HQ second floor',
      building: mockFloorPlans('org-1')[0].building,
    });
  });

  it('closes with null on cancel', async () => {
    await create(null);

    element.querySelector<HTMLButtonElement>('button[type="button"]')!.click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
