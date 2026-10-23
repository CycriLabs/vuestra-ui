import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { OrganizationDto } from '@eam-js/persons/api';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { FloorPlanDialog } from '../dialogs/floor-plan-dialog';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { FloorPlansSection } from './floor-plans-section';

const [OWNED, EMPLOYED, ARCHIVED] = TEST_ORGANIZATIONS;

@Component({
  imports: [FloorPlansSection],
  template: `<organization-floor-plans [organization]="organization()" />`,
})
class Host {
  readonly organization = signal<OrganizationDto>(OWNED);
}

describe('FloorPlansSection', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );
  const rows = () => Array.from(element.querySelectorAll('tbody tr'));

  async function render(organization: OrganizationDto) {
    fixture = TestBed.createComponent(Host);
    fixture.componentInstance.organization.set(organization);
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(false));
    await TestBed.configureTestingModule({
      imports: [
        Host,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    }).compileComponents();
  });

  it('lists the floor plans with building, floors and desks', async () => {
    await render(OWNED);

    expect(rows()).toHaveLength(2);
    expect(text()).toContain('HQ office');
    expect(text()).toContain('Main building');
    expect(text()).toContain('2nd floor, 3rd floor');
    expect(rows()[0].textContent).toContain('12');
  });

  it('lets admins and owners create, rename and delete plans', async () => {
    await render(OWNED);

    button('Create floor plan')!.click();
    expect(openDialog).toHaveBeenCalledWith(
      FloorPlanDialog,
      expect.objectContaining({ data: {} })
    );

    element
      .querySelector<HTMLButtonElement>('[aria-label="Actions for HQ office"]')!
      .click();
    await fixture.whenStable();
    button('Delete')!.click();
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'persons.floorPlans.deleteConfirmation.message',
        params: { floorPlan: 'HQ office', desks: 12 },
      })
    );
  });

  it('opens a plan in the editor for admins and owners', async () => {
    await render(OWNED);

    const link = element.querySelector('tbody a')!;
    expect(link.getAttribute('href')).toBe(
      '/floor-plans/b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10/edit'
    );
  });

  it('opens a plan for desk booking for employees', async () => {
    await render(EMPLOYED);

    expect(button('Create floor plan')).toBeUndefined();
    expect(element.querySelector('[aria-label^="Actions for"]')).toBeNull();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    (rows()[1] as HTMLElement).click();

    expect(navigate).toHaveBeenCalledWith(
      ['..', 'desk-booking'],
      expect.objectContaining({
        queryParams: {
          organization: EMPLOYED.id,
          floorPlan: '0c4e2a7b-8d55-4c3e-b1f9-6a2d9e8f7c31',
        },
      })
    );
  });

  it('keeps plans of archived organizations read-only', async () => {
    await render(ARCHIVED);

    expect(button('Create floor plan')).toBeUndefined();
    expect(element.querySelector('tbody a')!.getAttribute('href')).toContain(
      'desk-booking'
    );
  });
});
