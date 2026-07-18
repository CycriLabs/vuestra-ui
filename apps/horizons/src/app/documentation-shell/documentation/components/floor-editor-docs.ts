import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  emptyPlan,
  FloorEditor,
  FloorPlan,
  makeFloor,
  uid,
} from '@eam-js/components/floor-editor';
import { DemoComponents } from '../../../../components/demo-components';

function demoPlan(): FloorPlan {
  const floor = makeFloor('Ground floor', [
    { id: uid('wall'), x1: 100, y1: 100, x2: 620, y2: 100 },
    { id: uid('wall'), x1: 620, y1: 100, x2: 620, y2: 460 },
    { id: uid('wall'), x1: 620, y1: 460, x2: 100, y2: 460 },
    { id: uid('wall'), x1: 100, y1: 460, x2: 100, y2: 100 },
    { id: uid('wall'), x1: 400, y1: 100, x2: 400, y2: 460 },
  ]);
  floor.openings.push(
    { id: uid('op'), type: 'door', x: 240, y: 100, length: 70, angle: 0 },
    { id: uid('op'), type: 'window', x: 500, y: 460, length: 90, angle: 0 },
    { id: uid('op'), type: 'door', x: 400, y: 300, length: 60, angle: 90 }
  );
  floor.furniture.push(
    { id: uid('furn'), type: 'sofa', x: 240, y: 380, w: 170, h: 72 },
    { id: uid('furn'), type: 'bed', x: 510, y: 220, w: 110, h: 160 },
    { id: uid('furn'), type: 'roundTable', x: 240, y: 240, w: 100, h: 100 }
  );
  floor.texts.push(
    { id: uid('text'), x: 240, y: 160, text: 'Living room' },
    { id: uid('text'), x: 510, y: 420, text: 'Bedroom' }
  );
  floor.markers.push({
    id: uid('marker'),
    x: 160,
    y: 200,
    icon: 'thermostat',
    label: 'Sensor A1',
  });
  const plan = emptyPlan();
  plan.floors = [floor];
  return plan;
}

@Component({
  imports: [DemoComponents, FloorEditor, JsonPipe],
  template: `
    <demo-container>
      <demo-title>Floor Editor Component</demo-title>
      <demo-description>
        The <code>eamx-floor-editor</code> component is an interactive 2D
        floor-plan editor: draw walls (endpoints snap to corners), drop doors
        and windows onto walls, place furniture, text labels and generic
        markers, organized in multiple floors. The plan is plain JSON via a
        two-way <code>plan</code> binding — persistence stays with the consuming
        feature.
      </demo-description>

      <demo-section id="editor" title="Editor">
        <eamx-floor-editor [(plan)]="plan" />
      </demo-section>

      <demo-section id="shortcuts" title="Keyboard shortcuts">
        <ul class="list-inside list-disc space-y-1 text-sm">
          <li>
            <code>Ctrl+Z</code> / <code>Ctrl+Shift+Z</code> /
            <code>Ctrl+Y</code> — undo / redo
          </li>
          <li>
            <code>Ctrl+C</code> / <code>Ctrl+V</code> / <code>Ctrl+D</code> —
            copy / paste / duplicate (works across floors)
          </li>
          <li>
            <code>Delete</code> / <code>Backspace</code> — delete the selection
          </li>
          <li>
            Arrow keys — nudge by the snap step, <code>Shift</code> for a full
            grid cell
          </li>
          <li>
            <code>Escape</code> — cancel the active gesture, then clear the
            selection
          </li>
          <li>
            <code>Shift</code>/<code>Ctrl</code>-click or drag a box —
            multi-select
          </li>
          <li><code>Ctrl</code> + mouse wheel — zoom</li>
        </ul>
      </demo-section>

      <demo-section id="data" title="Plan data">
        <pre class="max-h-80 overflow-auto rounded-md border p-3 text-xs">{{
          plan() | json
        }}</pre>
      </demo-section>
    </demo-container>
  `,
})
export class FloorEditorDocs {
  protected readonly plan = signal<FloorPlan>(demoPlan());
}
