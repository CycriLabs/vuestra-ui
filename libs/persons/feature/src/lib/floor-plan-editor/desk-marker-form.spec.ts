import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FloorMarker } from '@vuestra/pro/floor-editor';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DeskMarkerData } from '@vuestra/persons/api';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import en from '../../i18n/en.json';
import {
  DefinitionsByType,
  toDeskFormModel,
  toDeskMarkerData,
} from './desk-form-model';
import { DeskMarkerForm } from './desk-marker-form';

const PLAIN: FloorMarker = { id: 'm1', x: 0, y: 0, icon: 'chair' };
const DESK: FloorMarker = {
  id: 'm2',
  x: 0,
  y: 0,
  data: { desk: { number: 'A-1', description: 'Window seat' } },
};

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};
const SIZE: PropertyDefinition = {
  key: 'size',
  name: 'Size',
  type: 'NUMBER',
  required: false,
  position: 1,
};

@Component({
  imports: [DeskMarkerForm],
  template: `
    <floor-plan-desk-form
      [definitions]="definitions"
      [marker]="marker()"
      [otherNumbers]="otherNumbers"
      [teams]="teams"
      (deskChange)="changes.push($event)"
    />
  `,
})
class Host {
  readonly marker = signal<FloorMarker>(PLAIN);
  readonly otherNumbers = new Set(['B-1']);
  definitions: DefinitionsByType = {};
  readonly teams = [{ id: 'team-marketing', name: 'Marketing' }];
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
          langs: { en: { persons: en, ...PROPERTIES_TEST_TRANSLATIONS } },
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

  it('sets the values of the desk properties', async () => {
    fixture.destroy();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    host.definitions = { DESK: [MONITOR, SIZE] };
    host.marker.set(DESK);
    element = fixture.nativeElement;
    await fixture.whenStable();

    expect(text()).toContain('Properties');
    expect(host.changes).toEqual([]);
    element.querySelector<HTMLElement>('#desk-property-monitor')?.click();
    await fixture.whenStable();
    await enter('property-size', '27');

    expect(host.changes.at(-1)).toEqual({
      number: 'A-1',
      description: 'Window seat',
      properties: { monitor: true, size: 27 },
    });
  });

  it('makes a desk a meeting room with a capacity and its properties', async () => {
    fixture.destroy();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    host.definitions = {
      DESK: [MONITOR],
      MEETING_ROOM: [{ ...SIZE, key: 'screen', name: 'Screen' }],
    };
    host.marker.set(DESK);
    element = fixture.nativeElement;
    await fixture.whenStable();

    const roomOption = [
      ...element.querySelectorAll<HTMLElement>('#desk-type [role="radio"]'),
    ].find(option => option.textContent?.includes('Room'));
    roomOption!.click();
    await fixture.whenStable();

    expect(input('capacity')!.value).toBe('6');
    expect(element.querySelector('#desk-property-screen')).not.toBeNull();
    expect(element.querySelector('#desk-property-monitor')).toBeNull();
    await enter('capacity', '10');
    expect(host.changes.at(-1)).toEqual({
      number: 'A-1',
      type: 'MEETING_ROOM',
      capacity: 10,
      description: 'Window seat',
    });
  });

  it('shows no properties without definitions', async () => {
    host.marker.set(DESK);
    await fixture.whenStable();

    expect(text()).not.toContain('Properties');
    expect(text()).toContain('Bookable for');
  });

  it('maps between desk data and form model', () => {
    expect(toDeskMarkerData(toDeskFormModel(null))).toBeNull();
    expect(
      toDeskMarkerData(
        toDeskFormModel({ number: 'A-1', description: ' ', active: true })
      )
    ).toEqual({ number: 'A-1' });
  });

  it('keeps known property values and the teams of a desk', () => {
    const desk: DeskMarkerData = {
      number: 'A-1',
      properties: { size: 24, removed: 'x' },
      teams: ['team-marketing'],
    };

    expect(toDeskMarkerData(toDeskFormModel(desk, [MONITOR, SIZE]))).toEqual({
      number: 'A-1',
      properties: { monitor: false, size: 24 },
      teams: ['team-marketing'],
    });
  });

  it('keeps the type and capacity of rooms only', () => {
    expect(
      toDeskMarkerData(
        toDeskFormModel({ number: 'R-1', type: 'MEETING_ROOM', capacity: 8 })
      )
    ).toEqual({ number: 'R-1', type: 'MEETING_ROOM', capacity: 8 });
    expect(
      toDeskMarkerData(
        toDeskFormModel({ number: 'P-1', type: 'PARKING_SPACE', capacity: 8 })
      )
    ).toEqual({ number: 'P-1', type: 'PARKING_SPACE' });
  });

  it('starts new desks with the default values', () => {
    const model = toDeskFormModel(null, [{ ...SIZE, defaultValue: 24 }]);

    expect(model.properties).toEqual({ size: 24 });
  });
});
