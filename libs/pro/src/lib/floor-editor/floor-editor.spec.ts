import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FileUpload } from '@eam-js/components/file-upload';
import { VpFloorEditor } from './floor-editor';
import { FloorPlan } from './model/floor-plan.types';
import { emptyPlan } from './model/floor-plan.utils';
import { FloorEditorStore } from './state/floor-editor-store';
import { VpFloorMarkerProperties } from './ui/floor-marker-properties';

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
  imports: [VpFloorEditor, VpFloorMarkerProperties],
  template: `
    <vp-floor-editor [markerDefaults]="{ icon: 'chair' }" [(plan)]="plan">
      <ng-template let-marker let-update="update" vpFloorMarkerProperties>
        <span class="desk-number">{{ $any(marker.data)?.number }}</span>
        <button
          class="renumber"
          type="button"
          (click)="update({ data: { number: 'B-2' } })"
        >
          Renumber
        </button>
      </ng-template>
    </vp-floor-editor>
  `,
})
class Host {
  readonly plan = signal<FloorPlan>(planWithMarker());
}

describe('VpFloorEditor', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const store = fixture.debugElement
      .query(By.directive(VpFloorEditor))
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

  describe('tool keys', () => {
    function press(target: Element, key: string, init: KeyboardEventInit = {}) {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      });
      target.dispatchEvent(event);
      return event;
    }

    function editorEl(el: HTMLElement) {
      return el.querySelector('vp-floor-editor') as HTMLElement;
    }

    it('selects the tools with the number keys in toolbar order', () => {
      const { store, el } = setup();
      const editor = editorEl(el);

      expect(press(editor, '3').defaultPrevented).toBe(true);
      expect(store.tool()).toBe('wall');
      press(editor, '5');
      expect(store.tool()).toBe('window');
      press(editor, '2');
      expect(store.tool()).toBe('pan');
      expect(press(editor, '6').defaultPrevented).toBe(false);
      expect(store.tool()).toBe('pan');
    });

    it('drops the draft wall when switching by key', () => {
      const { store, el } = setup();
      store.setTool('wall');
      store.draftWall.set({ x1: 0, y1: 0, x2: 10, y2: 0 });

      press(editorEl(el), '1');

      expect(store.tool()).toBe('select');
      expect(store.draftWall()).toBeNull();
    });

    it('adds a marker with M and a text with T', () => {
      const { fixture, store, el } = setup();
      press(editorEl(el), 'm');
      press(editorEl(el), 'T', { shiftKey: true });
      fixture.detectChanges();

      const floor = fixture.componentInstance.plan().floors[0];
      expect(floor.markers).toHaveLength(2);
      expect(floor.texts).toHaveLength(1);
      expect(store.selection()).toEqual([
        { kind: 'text', id: floor.texts[0].id },
      ]);
    });

    it('ignores auto-repeat, modifiers and keys typed into fields', () => {
      const { fixture, store, el } = setup();
      const editor = editorEl(el);

      press(editor, 'm', { repeat: true });
      press(editor, '3', { ctrlKey: true });
      press(editor, '3', { altKey: true });
      press(editor, '3', { metaKey: true });
      store.selectOne({ kind: 'marker', id: 'm1' });
      fixture.detectChanges();
      const field = el.querySelector('vp-floor-editor-side-panel input');
      expect(field).not.toBeNull();
      press(field as Element, '3');
      press(field as Element, 'm');

      expect(store.tool()).toBe('select');
      expect(fixture.componentInstance.plan().floors[0].markers).toHaveLength(
        1
      );
    });

    it('returns to the select tool on Escape after clearing the selection', () => {
      const { store, el } = setup();
      const editor = editorEl(el);
      store.setTool('door');
      store.selectOne({ kind: 'marker', id: 'm1' });

      press(editor, 'Escape');
      expect(store.selection()).toEqual([]);
      expect(store.tool()).toBe('door');

      expect(press(editor, 'Escape').defaultPrevented).toBe(true);
      expect(store.tool()).toBe('select');
      expect(press(editor, 'Escape').defaultPrevented).toBe(false);
    });

    it('shows the keys in the toolbar', () => {
      const { el } = setup();
      const wall = el.querySelector('[aria-label="Draw walls"]');
      expect(wall?.getAttribute('aria-keyshortcuts')).toBe('3');
    });

    it('turns the keys off with shortcuts = false', () => {
      @Component({
        imports: [VpFloorEditor],
        template: `<vp-floor-editor [shortcuts]="false" [(plan)]="plan" />`,
      })
      class NoShortcutsHost {
        readonly plan = signal<FloorPlan>(planWithMarker());
      }
      const fixture = TestBed.createComponent(NoShortcutsHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const store = fixture.debugElement
        .query(By.directive(VpFloorEditor))
        .injector.get(FloorEditorStore);

      press(editorEl(el), '3');
      press(editorEl(el), 'm');
      store.setTool('wall');
      press(editorEl(el), 'Escape');

      expect(store.tool()).toBe('wall');
      expect(fixture.componentInstance.plan().floors[0].markers).toHaveLength(
        1
      );
      const wall = el.querySelector('[aria-label="Draw walls"]');
      expect(wall?.hasAttribute('aria-keyshortcuts')).toBe(false);
    });
  });

  describe('images', () => {
    @Component({
      imports: [VpFloorEditor],
      template: `
        <vp-floor-editor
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
