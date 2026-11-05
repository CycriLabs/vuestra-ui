import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import { FileUpload } from '@vuestra/components/file-upload';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Tooltip } from '@vuestra/components/tooltip';
import { Sel, SelKind } from '../geometry/geometry';
import {
  DEFAULT_MARKER_ICON,
  DEFAULT_MARKER_SIZE,
  DEFAULT_TEXT_SIZE,
  FloorMarker,
  FloorText,
  Furniture,
  FURNITURE_COLOR,
  FURNITURE_DEFAULT_SIZE,
  FURNITURE_LABELS,
  FurnitureType,
  Opening,
  OpeningMotion,
  OpeningType,
  SectionalHand,
  SliderStyle,
  Wall,
} from '../model/floor-plan.types';
import { FloorEditorStore } from '../state/floor-editor-store';
import { FloorImageUpload, FloorImageUrls } from '../state/floor-image-urls';
import { FloorMarkerPropertiesContext } from './floor-marker-properties';
import { numberValue } from './number-value';

let nextPanelId = 0;

interface SelectOption<T> {
  value: T;
  label: string;
}

const OPENING_TYPES: SelectOption<OpeningType>[] = [
  { value: 'door', label: 'Door' },
  { value: 'window', label: 'Window' },
];

const OPENING_MOTIONS: SelectOption<OpeningMotion>[] = [
  { value: 'swing', label: 'Swing' },
  { value: 'slide', label: 'Slide' },
];

const SLIDER_STYLES: SelectOption<SliderStyle>[] = [
  { value: 'single', label: 'Single' },
  { value: 'bypass', label: 'Bypass' },
  { value: 'biparting', label: 'Biparting' },
];

const SECTIONAL_HANDS: SelectOption<SectionalHand>[] = [
  { value: 'right', label: 'Right' },
  { value: 'left', label: 'Left' },
];

const FURNITURE_TYPES: SelectOption<FurnitureType>[] = (
  Object.keys(FURNITURE_DEFAULT_SIZE) as FurnitureType[]
).map(value => ({ value, label: FURNITURE_LABELS[value] }));

/** Image types offered by the background image upload. */
const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';

const KIND_META: Record<SelKind, { label: string; icon: string }> = {
  wall: { label: 'Wall', icon: 'polyline' },
  opening: { label: 'Opening', icon: 'door_front' },
  text: { label: 'Text', icon: 'text_fields' },
  furniture: { label: 'Furniture', icon: 'chair' },
  marker: { label: 'Marker', icon: 'place' },
};

/**
 * Right-hand panel: the property form for the current selection, plus floor
 * and plan settings. Numeric/text edits update live and collapse into one
 * undo step per field (bursts).
 */
@Component({
  selector: 'vp-floor-editor-side-panel',
  imports: [
    Button,
    Checkbox,
    FileUpload,
    FormFieldImports,
    Icon,
    Input,
    NgTemplateOutlet,
    Select,
    Tooltip,
  ],
  templateUrl: './floor-editor-side-panel.html',
  styleUrl: './floor-editor-side-panel.css',
})
export class VpFloorEditorSidePanel {
  protected readonly store = inject(FloorEditorStore);

  private readonly images = inject(FloorImageUrls);
  private readonly fileUpload = viewChild(FileUpload);

  /** Stores a background image, see `vp-floor-editor`. Hides the upload if null. */
  readonly imageUpload = input<FloorImageUpload | null>(null);

  protected readonly imageTypes = IMAGE_TYPES;
  protected readonly uploading = signal(false);
  protected readonly imageError = signal<string | null>(null);

  /** Feature-specific properties of the selected marker, see `VpFloorMarkerProperties`. */
  readonly markerProperties =
    input<TemplateRef<FloorMarkerPropertiesContext> | null>(null);

  /** Prefix for field ids, unique per editor so labels target their own input. */
  private readonly idPrefix = `vp-floor-panel-${nextPanelId++}`;

  protected readonly openingTypes = OPENING_TYPES;
  protected readonly openingMotions = OPENING_MOTIONS;
  protected readonly sliderStyles = SLIDER_STYLES;
  protected readonly sectionalHands = SECTIONAL_HANDS;
  protected readonly furnitureTypes = FURNITURE_TYPES;
  protected readonly defaultTextSize = DEFAULT_TEXT_SIZE;
  protected readonly defaultMarkerSize = DEFAULT_MARKER_SIZE;
  protected readonly defaultMarkerIcon = DEFAULT_MARKER_ICON;
  protected readonly furnitureColor = FURNITURE_COLOR;

  protected readonly sel = this.store.selectedOne;
  protected readonly selectionCount = computed(
    () => this.store.selection().length
  );

  protected readonly kindMeta = computed(() => {
    const s = this.sel();
    return s ? KIND_META[s.kind] : null;
  });

  protected readonly wall = computed(() => this.elementOf<Wall>('wall'));
  protected readonly opening = computed(() =>
    this.elementOf<Opening>('opening')
  );
  protected readonly text = computed(() => this.elementOf<FloorText>('text'));
  protected readonly furniture = computed(() =>
    this.elementOf<Furniture>('furniture')
  );
  protected readonly marker = computed(() =>
    this.elementOf<FloorMarker>('marker')
  );

  protected readonly markerContext =
    computed<FloorMarkerPropertiesContext | null>(() => {
      const marker = this.marker();
      if (!marker) return null;
      return {
        $implicit: marker,
        marker,
        update: (patch, live = false) =>
          this.store.updateElement('marker', marker.id, patch, live),
      };
    });

  protected readonly wallLength = computed(() => {
    const w = this.wall();
    return w ? Math.round(Math.hypot(w.x2 - w.x1, w.y2 - w.y1)) : 0;
  });

  protected fid(field: string): string {
    return `${this.idPrefix}-${field}`;
  }

  private elementOf<T>(kind: SelKind): T | null {
    const s = this.sel();
    if (s?.kind !== kind) return null;
    return (this.store.findElement(s) as T) ?? null;
  }

  // ---- generic field patchers -------------------------------------------------

  protected patchNum(sel: Sel, field: string, ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v)) return;
    this.store.updateElement(sel.kind, sel.id, { [field]: v } as never, true);
  }

  protected patchStr(sel: Sel, field: string, ev: Event): void {
    const v = (ev.target as HTMLInputElement).value;
    this.store.updateElement(sel.kind, sel.id, { [field]: v } as never, true);
  }

  /** Patch from a value-emitting control (`vx-select`, `vx-checkbox`). */
  protected patchValue(
    sel: Sel,
    field: string,
    value: unknown,
    live = true
  ): void {
    if (value == null) return;
    this.store.updateElement(
      sel.kind,
      sel.id,
      { [field]: value } as never,
      live
    );
  }

  // ---- element-specific -----------------------------------------------------------

  /** Resize a wall from its start point along its current direction. */
  protected setWallLength(w: Wall, ev: Event): void {
    const len = numberValue(ev);
    if (!Number.isFinite(len) || len <= 0) return;
    const cur = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
    const [dx, dy] =
      cur === 0 ? [1, 0] : [(w.x2 - w.x1) / cur, (w.y2 - w.y1) / cur];
    this.store.updateElement(
      'wall',
      w.id,
      { x2: w.x1 + dx * len, y2: w.y1 + dy * len },
      true
    );
  }

  /** Changing the furniture type also adopts that type's default size. */
  protected setFurnitureType(f: Furniture, type: FurnitureType | null): void {
    if (!type) return;
    const size = FURNITURE_DEFAULT_SIZE[type];
    this.store.updateElement('furniture', f.id, { type, w: size.w, h: size.h });
  }

  // ---- floor & plan settings ---------------------------------------------------------

  protected renameFloor(ev: Event): void {
    const name = (ev.target as HTMLInputElement).value.trim();
    if (name) this.store.renameFloor(name);
  }

  protected setFloorImage(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value.trim();
    this.store.commitFloor(
      { image: value || undefined },
      `floor:${this.store.activeFloor().id}:image`
    );
  }

  protected async uploadFloorImage(files: File[]): Promise<void> {
    const upload = this.imageUpload();
    const file = files[0];
    if (!upload || !file || this.uploading()) return;
    const floorId = this.store.activeFloor().id;
    this.uploading.set(true);
    this.imageError.set(null);
    try {
      this.store.setFloorImage(floorId, await upload(file));
    } catch {
      this.imageError.set('The image could not be uploaded.');
    } finally {
      this.uploading.set(false);
      this.fileUpload()?.clear();
    }
  }

  /** Adapt the plan height to the aspect ratio of the floor's image. */
  protected async fitPlanToImage(): Promise<void> {
    const url = this.images.url(this.store.activeFloor().image);
    if (!url) return;
    this.imageError.set(null);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) return;
      const height = Math.round(
        (this.store.plan().width * image.naturalHeight) / image.naturalWidth
      );
      this.store.updatePlan({ height: Math.max(100, height) });
    } catch {
      this.imageError.set('The image could not be loaded.');
    }
  }

  protected setFloorImageOpacity(ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v)) return;
    this.store.commitFloor(
      { imageOpacity: Math.min(1, Math.max(0, v)) },
      `floor:${this.store.activeFloor().id}:imageOpacity`
    );
  }

  protected setPlanNum(field: 'width' | 'height', ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v) || v < 100) return;
    this.store.updatePlan({ [field]: v }, true);
  }

  protected setGrid(ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v) || v < 2) return;
    this.store.setGrid(v);
  }

  protected setBackground(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this.store.updatePlan({ background: value || undefined }, true);
  }
}
