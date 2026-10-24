import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FloorMarker } from '@eam-js/components/floor-editor';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { DeskMarkerData } from '@eam-js/persons/api';
import en from '../../i18n/en.json';
import {
  DeskMarkerForm,
  toDeskFormModel,
  toDeskMarkerData,
} from './desk-marker-form';

const PLAIN: FloorMarker = { id: 'm1', x: 0, y: 0, icon: 'chair' };
const DESK: FloorMarker = {
  id: 'm2',
  x: 0,
  y: 0,
  data: { desk: { number: 'A-1', description: 'Window seat' } },
};

@Component({
  imports: [DeskMarkerForm],
  template: `
    <floor-plan-desk-form
      [marker]="marker()"
      [otherNumbers]="otherNumbers"
      (deskChange)="changes.push($event)"
    />
  `,
})
class Host {
  readonly marker = signal<FloorMarker>(PLAIN);
  readonly otherNumbers = new Set(['B-1']);
  readonly changes: (DeskMarkerData | null)[] = [];
}

describe('DeskMarkerForm', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;
  let host: Host;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#desk-${id}`);
  const toggle = (id: string) =>
    element.querySelector<HTMLButtonElement>(`#desk-${id} button, #desk-${id}`);
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function enter(id: string, value: string) {
    input(id)!.value = value;
    input(id)!.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        Host,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('emits nothing when a marker is selected', async () => {
    host.marker.set(DESK);
    await fixture.whenStable();

    expect(host.changes).toEqual([]);
    expect(input('number')!.value).toBe('A-1');
    expect(input('description')!.value).toBe('Window seat');
  });

  it('makes a marker a bookable desk', async () => {
    expect(input('number')).toBeNull();

    toggle('bookable')!.click();
    await fixture.whenStable();
    await enter('number', 'A-7');

    expect(host.changes.at(-1)).toEqual({ number: 'A-7' });
  });

  it('deactivates a desk and removes the desk again', async () => {
    host.marker.set(DESK);
    await fixture.whenStable();

    toggle('active')!.click();
    await fixture.whenStable();
    expect(host.changes.at(-1)).toEqual({
      number: 'A-1',
      description: 'Window seat',
      active: false,
    });

    toggle('bookable')!.click();
    await fixture.whenStable();
    expect(host.changes.at(-1)).toBeNull();
  });

  it('requires a desk number', async () => {
    host.marker.set(DESK);
    await fixture.whenStable();

    await enter('number', '  ');

    expect(input('number')!.getAttribute('aria-invalid')).toBe('true');
    expect(text()).toContain('Enter a desk number.');
  });

  it('requires a unique desk number', async () => {
    host.marker.set(DESK);
    await fixture.whenStable();

    await enter('number', 'B-1 ');

    expect(input('number')!.getAttribute('aria-invalid')).toBe('true');
    expect(text()).toContain('Another desk has this number.');
  });

  it('maps between desk data and form model', () => {
    expect(toDeskMarkerData(toDeskFormModel(null))).toBeNull();
    expect(
      toDeskMarkerData(
        toDeskFormModel({ number: 'A-1', description: ' ', active: true })
      )
    ).toEqual({ number: 'A-1' });
  });
});
