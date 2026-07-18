import { Component, inject, signal } from '@angular/core';
import { Button } from '../../button/button';
import { ClickOutside } from '../../click-outside';
import { Icon } from '../../icon/icon';
import { Select } from '../../select/select';
import { Tooltip } from '../../tooltip/tooltip';
import { FloorFurniture } from '../canvas/furniture';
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
}

const TOOLS: ToolMeta[] = [
  { id: 'select', icon: 'arrow_selector_tool', label: 'Select' },
  {
    id: 'pan',
    icon: 'pan_tool',
    label: 'Pan (or hold Space / middle mouse button)',
  },
  { id: 'wall', icon: 'polyline', label: 'Draw walls' },
  { id: 'door', icon: 'door_front', label: 'Place door' },
  { id: 'window', icon: 'window', label: 'Place window' },
];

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
 * undo/redo, and the floor switcher.
 */
@Component({
  selector: 'eamx-floor-editor-toolbar',
  imports: [Button, ClickOutside, FloorFurniture, Icon, Select, Tooltip],
  templateUrl: './floor-editor-toolbar.html',
  styleUrl: './floor-editor-toolbar.css',
})
export class FloorEditorToolbar {
  protected readonly store = inject(FloorEditorStore);
  protected readonly tools = TOOLS;
  protected readonly furniturePreviews = FURNITURE_PREVIEWS;

  protected readonly addMenuOpen = signal(false);

  protected setTool(tool: EditorTool): void {
    this.store.tool.set(tool);
    this.store.draftWall.set(null);
    this.store.marquee.set(null);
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
