import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FileUpload } from '../file-upload/file-upload';
import { FloorEditor } from './floor-editor';
import { FloorPlan } from './model/floor-plan.types';
import { emptyPlan } from './model/floor-plan.utils';
import { FloorEditorStore } from './state/floor-editor-store';
import { FloorMarkerProperties } from './ui/floor-marker-properties';

function planWithMarker(): FloorPlan {
  const plan = emptyPlan();
  plan.floors[0].markers.push({
    id: 'm1',
    x: 100,
    y: 100,
    data: { number: 'A-1' },
  });
  return plan;
}

@Component({
  imports: [FloorEditor, FloorMarkerProperties],
  template: `
    <vx-floor-editor [markerDefaults]="{ icon: 'chair' }" [(plan)]="plan">
      <ng-template let-marker let-update="update" vxFloorMarkerProperties>
        <span class="desk-number">{{ $any(marker.data)?.number }}</span>
        <button
          class="renumber"
          type="button"
          (click)="update({ data: { number: 'B-2' } })"
        >
          Renumber
        </button>
      </ng-template>
    </vx-floor-editor>
  `,
})
class Host {
  readonly plan = signal<FloorPlan>(planWithMarker());
}

describe('FloorEditor', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const store = fixture.debugElement
      .query(By.directive(FloorEditor))
      .injector.get(FloorEditorStore);
    return { fixture, store, el: fixture.nativeElement as HTMLElement };
  }

  it('renders the marker properties template for the selected marker only', () => {
    const { fixture, store, el } = setup();
    expect(el.querySelector('.desk-number')).toBeNull();

    store.selectOne({ kind: 'marker', id: 'm1' });
    fixture.detectChanges();

    expect(el.querySelector('.desk-number')?.textContent).toBe('A-1');
  });

  it('updates the marker through the editor history', () => {
    const { fixture, store, el } = setup();
    store.selectOne({ kind: 'marker', id: 'm1' });
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('.renumber')?.click();
    fixture.detectChanges();

    const marker = () => fixture.componentInstance.plan().floors[0].markers[0];
    expect(marker().data).toEqual({ number: 'B-2' });
    expect(el.querySelector('.desk-number')?.textContent).toBe('B-2');

    store.undo();
    fixture.detectChanges();
    expect(marker().data).toEqual({ number: 'A-1' });
  });

  it('applies the marker defaults to markers added with the marker tool', () => {
    const { fixture, store } = setup();
    store.addMarker();
    fixture.detectChanges();

    const markers = fixture.componentInstance.plan().floors[0].markers;
    expect(markers[1].icon).toBe('chair');
  });

  describe('images', () => {
    @Component({
      imports: [FloorEditor],
      template: `
        <vx-floor-editor
          [imageResolver]="resolve"
          [imageUpload]="upload"
          [(plan)]="plan"
        />
      `,
    })
    class ImageHost {
      readonly plan = signal<FloorPlan>(emptyPlan());
      readonly upload = vi.fn((file: File) =>
        Promise.resolve(`attachment:${file.name}`)
      );
      readonly resolve = vi.fn((ref: string) => Promise.resolve(`blob:${ref}`));
    }

    async function flush(fixture: { whenStable(): Promise<unknown> }) {
      for (let i = 0; i < 3; i++) await fixture.whenStable();
    }

    it('uploads a background image and draws it with the resolved URL', async () => {
      const fixture = TestBed.createComponent(ImageHost);
      fixture.detectChanges();
      const upload = fixture.debugElement.query(By.directive(FileUpload));
      const file = new File(['png'], 'plan.png', { type: 'image/png' });

      (upload.componentInstance as FileUpload).filesChanged.emit([file]);
      await flush(fixture);
      fixture.detectChanges();

      const host = fixture.componentInstance;
      expect(host.upload).toHaveBeenCalledWith(file);
      expect(host.plan().floors[0].image).toBe('attachment:plan.png');
      expect(host.resolve).toHaveBeenCalledWith('attachment:plan.png');
      const image = (fixture.nativeElement as HTMLElement).querySelector(
        'svg image'
      );
      expect(image?.getAttribute('href')).toBe('blob:attachment:plan.png');
    });

    it('offers no upload without imageUpload', () => {
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.directive(FileUpload))).toBeNull();
    });
  });
});
