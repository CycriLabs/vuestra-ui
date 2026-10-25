import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VpFloorViewer } from './floor-viewer';
import { FloorMarker, FloorPlan } from './model/floor-plan.types';
import { emptyPlan } from './model/floor-plan.utils';

function plan(): FloorPlan {
  const p = emptyPlan();
  p.floors[0].markers.push(
    { id: 'free', x: 100, y: 100, label: 'A-1', badge: { text: '½' } },
    {
      id: 'maintenance',
      x: 200,
      y: 100,
      label: 'A-2',
      title: 'A-2 — under maintenance',
      disabled: true,
    }
  );
  return p;
}

@Component({
  imports: [VpFloorViewer],
  template: `
    <vp-floor-viewer
      [plan]="plan"
      [(selectedMarker)]="selected"
      (markerSelect)="selections.push($event)"
    />
  `,
})
class Host {
  readonly plan = plan();
  readonly selected = signal<string | null>(null);
  readonly selections: FloorMarker[] = [];
}

describe('VpFloorViewer', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const marker = (label: string) =>
      Array.from(el.querySelectorAll<HTMLElement>('.fp-marker')).find(
        m => m.querySelector('.mlabel')?.textContent?.trim() === label
      ) as HTMLElement;
    return { fixture, host: fixture.componentInstance, marker };
  }

  it('selects an enabled marker by keyboard', () => {
    const { fixture, host, marker } = setup();
    const free = marker('A-1');
    expect(free.getAttribute('tabindex')).toBe('0');

    free.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(host.selected()).toBe('free');
    expect(host.selections.map(m => m.id)).toEqual(['free']);
  });

  it('keeps a disabled marker out of focus and selection', () => {
    const { fixture, host, marker } = setup();
    const disabled = marker('A-2');
    expect(disabled.getAttribute('tabindex')).toBe('-1');
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(disabled.classList).toContain('disabled');

    disabled.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(host.selected()).toBeNull();
    expect(host.selections).toEqual([]);
  });

  it('uses the title as tooltip and accessible name', () => {
    const { marker } = setup();
    const disabled = marker('A-2');
    expect(disabled.getAttribute('title')).toBe('A-2 — under maintenance');
    expect(disabled.getAttribute('aria-label')).toBe('A-2 — under maintenance');
    expect(marker('A-1').getAttribute('aria-label')).toBe('A-1');
  });

  it('renders the badge', () => {
    const { marker } = setup();
    expect(marker('A-1').querySelector('.mbadge')?.textContent?.trim()).toBe(
      '½'
    );
    expect(marker('A-2').querySelector('.mbadge')).toBeNull();
  });
});
