import { Component, inject, input, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ClickOutside } from '@vuestra/components/click-outside';
import { Icon } from '@vuestra/components/icon';
import { KbdComponent } from '@vuestra/components/kbd';
import { Select } from '@vuestra/components/select';
import { Tooltip } from '@vuestra/components/tooltip';
import { VpFloorFurniture } from '../canvas/furniture';
import {
  Furniture,
  FURNITURE_DEFAULT_SIZE,
  FURNITURE_LABELS,
  FurnitureType,
} from '../model/floor-plan.types';
import { EditorTool, FloorEditorStore } from '../state/floor-editor-store';

interface ToolMeta {
  id: EditorTool;
  icon: string;
  label: string;
  /** Tooltip addition after the label and key. */
  hint?: string;
}

const TOOLS: ToolMeta[] = [
  { id: 'select', icon: 'arrow_selector_tool', label: 'Select' },
  {
    id: 'pan',
    icon: 'pan_tool',
    label: 'Pan',
    hint: 'or hold Space / middle mouse button',
  },
  { id: 'wall', icon: 'polyline', label: 'Draw walls' },
  { id: 'door', icon: 'door_front', label: 'Place door' },
  { id: 'window', icon: 'window', label: 'Place window' },
];

/** Number keys select the tools in toolbar order, as in `vp-ink-toolbar`. */
export const TOOL_KEYS: Readonly<Record<string, EditorTool>> =
  Object.fromEntries(TOOLS.map((t, i) => [`${i + 1}`, t.id]));

/** Keys of the "Add" menu actions (lowercase `KeyboardEvent.key`). */
export const ADD_KEYS = { marker: 'm', text: 't' } as const;

interface FurniturePreview {
  type: FurnitureType;
  label: string;
  furniture: Furniture;
  viewBox: string;
}

const FURNITURE_PREVIEWS: FurniturePreview[] = (
  Object.keys(FURNITURE_DEFAULT_SIZE) as FurnitureType[]
).map(type => {
  const { w, h } = FURNITURE_DEFAULT_SIZE[type];
  const pad = 8;
  return {
    type,
    label: FURNITURE_LABELS[type],
    furniture: { id: `preview_${type}`, type, x: 0, y: 0, w, h },
    viewBox: `${-w / 2 - pad} ${-h / 2 - pad} ${w + 2 * pad} ${h + 2 * pad + (type === 'tv' ? h : 0)}`,
  };
});

/**
 * Top toolbar: tool switch, "Add" menu (marker, text, furniture glyphs),
 * undo/redo, and the floor switcher. The keys are handled by
 * `vp-floor-editor`; the toolbar only shows them.
 */
@Component({
  selector: 'vp-floor-editor-toolbar',
  imports: [
    Button,
    ClickOutside,
    VpFloorFurniture,
    Icon,
    KbdComponent,
    Select,
    Tooltip,
  ],
  templateUrl: './floor-editor-toolbar.html',
  styleUrl: './floor-editor-toolbar.css',
})
export class VpFloorEditorToolbar {
  protected readonly store = inject(FloorEditorStore);
  protected readonly tools = TOOLS;
  protected readonly furniturePreviews = FURNITURE_PREVIEWS;

  /** Show the keyboard shortcuts in tooltips and the "Add" menu. */
  readonly shortcuts = input(true);

  protected readonly addMenuOpen = signal(false);

  protected key(tool: EditorTool): string | null {
    if (!this.shortcuts()) return null;
    return `${TOOLS.findIndex(t => t.id === tool) + 1}`;
  }

  protected addKey(action: keyof typeof ADD_KEYS): string | null {
    return this.shortcuts() ? ADD_KEYS[action].toUpperCase() : null;
  }

  protected tooltip(tool: ToolMeta): string {
    const key = this.key(tool.id);
    const label = key ? `${tool.label} (${key})` : tool.label;
    return tool.hint ? `${label} — ${tool.hint}` : label;
  }

  protected setTool(tool: EditorTool): void {
    this.store.setTool(tool);
  }

  protected toggleAddMenu(): void {
    this.addMenuOpen.update(open => !open);
  }

  protected closeAddMenu(): void {
    this.addMenuOpen.set(false);
  }

  protected addMarker(): void {
    this.store.addMarker({});
    this.closeAddMenu();
  }

  protected addText(): void {
    this.store.addText();
    this.closeAddMenu();
  }

  protected addFurniture(type: FurnitureType): void {
    this.store.addFurniture(type);
    this.closeAddMenu();
  }

  protected switchFloor(id: string | null): void {
    if (id) this.store.switchFloor(id);
  }
}
