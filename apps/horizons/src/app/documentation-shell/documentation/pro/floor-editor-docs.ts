import { JsonPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  emptyPlan,
  VpFloorEditor,
  FloorMarker,
  VpFloorMarkerProperties,
  FloorPlan,
  VpFloorViewer,
  makeFloor,
  uid,
} from '@vuestra/pro/floor-editor';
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
  plan.floors = [floor, officeFloor()];
  return plan;
}

const FREE_COLOR = '#16a34a';
const BOOKED_COLOR = '#dc2626';
const PARTLY_COLOR = '#f59e0b';

interface DeskData {
  booked: boolean;
}

/** An office with one bookable desk marker per desk. */
function officeFloor() {
  const floor = makeFloor('Office', [
    { id: uid('wall'), x1: 100, y1: 100, x2: 700, y2: 100 },
    { id: uid('wall'), x1: 700, y1: 100, x2: 700, y2: 480 },
    { id: uid('wall'), x1: 700, y1: 480, x2: 100, y2: 480 },
    { id: uid('wall'), x1: 100, y1: 480, x2: 100, y2: 100 },
  ]);
  floor.openings.push({
    id: uid('op'),
    type: 'door',
    x: 100,
    y: 420,
    length: 70,
    angle: 90,
  });
  [200, 340, 480, 620].forEach((x, i) =>
    [180, 380].forEach((y, j) => {
      const booked = (i + j) % 3 === 0;
      floor.furniture.push({
        id: uid('furn'),
        type: 'desk',
        x,
        y,
        w: 100,
        h: 50,
      });
      const desk = i * 2 + j + 1;
      floor.markers.push({
        id: uid('marker'),
        x,
        y: y + (j ? -50 : 50),
        icon: 'chair',
        size: 28,
        label: `Desk ${desk}`,
        color: booked ? BOOKED_COLOR : FREE_COLOR,
        data: { booked } satisfies DeskData,
        // viewer states: a desk under maintenance and a half-booked one
        ...(desk === 8 && {
          disabled: true,
          title: 'Desk 8 — under maintenance',
        }),
        ...(desk === 4 &&
          !booked && {
            badge: { color: PARTLY_COLOR, text: '½' },
            title: 'Desk 4 — booked in the morning',
          }),
      });
    })
  );
  return floor;
}

@Component({
  imports: [
    Button,
    Checkbox,
    DemoComponents,
    VpFloorEditor,
    VpFloorMarkerProperties,
    VpFloorViewer,
    JsonPipe,
  ],
  template: `
    <demo-container>
      <demo-title>Floor Editor Component</demo-title>
      <demo-description>
        The <code>vp-floor-editor</code> component is an interactive 2D
        floor-plan editor: draw walls (endpoints snap to corners), drop doors
        and windows onto walls, place furniture, text labels and generic
        markers, organized in multiple floors. The plan is plain JSON via a
        two-way <code>plan</code> binding — persistence stays with the consuming
        feature.
      </demo-description>

      <demo-section id="editor" title="Editor">
        <vp-floor-editor [(plan)]="plan" />
      </demo-section>

      <demo-section id="marker-properties" title="Marker properties">
        <p class="mb-3 text-sm">
          Features edit their own marker data in a projected
          <code>ng-template[vpFloorMarkerProperties]</code>; its
          <code>update</code> goes through the editor history, so the changes
          can be undone. <code>markerDefaults</code> applies to markers added
          with the marker tool — here, new markers are desks. Select a desk on
          the <em>Office</em> floor to toggle its booking.
        </p>
        <vp-floor-editor [markerDefaults]="deskDefaults" [(plan)]="plan">
          <ng-template let-marker let-update="update" vpFloorMarkerProperties>
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox
                id="demo-desk-booked"
                [checked]="isBooked(marker)"
                (checkedChange)="update(bookingPatch($event))"
              />
              <label for="demo-desk-booked">Booked</label>
            </div>
          </ng-template>
        </vp-floor-editor>
      </demo-section>

      <demo-section id="images" title="Background images">
        <p class="mb-3 text-sm">
          <code>imageUpload</code> adds a drop zone for floor backgrounds and
          stores the returned reference in <code>Floor.image</code>;
          <code>imageResolver</code> turns references into URLs to draw, e.g.
          object URLs of authenticated downloads. Here, images are kept in
          memory as <code>demo-image:&lt;n&gt;</code>.
        </p>
        <vp-floor-editor
          [imageResolver]="resolveImage"
          [imageUpload]="uploadImage"
          [(plan)]="imagePlan"
        />
      </demo-section>

      <demo-section id="viewer" title="Viewer">
        <p class="mb-3 text-sm">
          <code>vp-floor-viewer</code> shows the same plan read-only: switch
          floors, drag or scroll to pan, <code>Ctrl</code> + wheel to zoom.
          Markers stay selectable — on the <em>Office</em> floor, select a desk
          and book or release it. <code>disabled</code> markers (desk 8, under
          maintenance) are dimmed and cannot be selected;
          <code>title</code> shows a tooltip and <code>badge</code> marks desk 4
          as half booked.
        </p>
        <div class="mb-3 flex min-h-9 items-center gap-3 text-sm">
          @if (selectedDesk(); as desk) {
            <span>
              <strong>{{ desk.label }}</strong> —
              {{ isBooked(desk) ? 'booked' : 'free' }}
            </span>
            <button
              size="sm"
              type="button"
              variant="outline"
              vxButton
              (click)="toggleBooking(desk)"
            >
              {{ isBooked(desk) ? 'Release' : 'Book' }}
            </button>
          } @else {
            <span class="text-muted-foreground">No marker selected.</span>
          }
        </div>
        <vp-floor-viewer
          class="h-112"
          [plan]="plan()"
          [(selectedMarker)]="selectedMarker"
        />
      </demo-section>

      <demo-section id="shortcuts" title="Keyboard shortcuts">
        <p class="mb-3 text-sm">
          The keys work while the editor has focus and not while typing in a
          field. <code>[shortcuts]="false"</code> turns off the single-key
          shortcuts (tools, <em>Add</em>, <code>Escape</code> to select).
        </p>
        <ul class="list-inside list-disc space-y-1 text-sm">
          <li>
            <code>1</code>–<code>5</code> — select, pan, draw walls, place door,
            place window
          </li>
          <li><code>M</code> / <code>T</code> — add a marker / a text</li>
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
            selection, then return to the select tool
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
  protected readonly selectedMarker = signal<string | null>(null);
  protected readonly imagePlan = signal<FloorPlan>(emptyPlan());
  private readonly uploadedImages = new Map<string, Blob>();

  /** Demo upload: keeps the file in memory and returns a reference to it. */
  protected readonly uploadImage = (file: File): Promise<string> => {
    const ref = `demo-image:${this.uploadedImages.size + 1}`;
    this.uploadedImages.set(ref, file);
    return Promise.resolve(ref);
  };

  /** Demo resolver: an object URL of the stored file; the editor revokes it. */
  protected readonly resolveImage = (ref: string): Promise<string> => {
    const blob = this.uploadedImages.get(ref);
    return blob
      ? Promise.resolve(URL.createObjectURL(blob))
      : Promise.reject(new Error(`Unknown image ${ref}`));
  };

  protected readonly deskDefaults: Partial<FloorMarker> = {
    icon: 'chair',
    size: 28,
    color: FREE_COLOR,
    data: { booked: false } satisfies DeskData,
  };

  protected readonly selectedDesk = computed(() => {
    const id = this.selectedMarker();
    for (const floor of this.plan().floors) {
      const marker = floor.markers.find(m => m.id === id);
      if (marker) return marker;
    }
    return null;
  });

  protected isBooked(marker: FloorMarker): boolean {
    return !!(marker.data as DeskData | undefined)?.booked;
  }

  protected bookingPatch(booked: boolean): Partial<FloorMarker> {
    return {
      color: booked ? BOOKED_COLOR : FREE_COLOR,
      data: { booked } satisfies DeskData,
    };
  }

  /** Plans are immutable: replace the marker instead of mutating it. */
  protected toggleBooking(desk: FloorMarker): void {
    const booked = !this.isBooked(desk);
    const color = booked ? BOOKED_COLOR : FREE_COLOR;
    this.plan.update(plan => ({
      ...plan,
      floors: plan.floors.map(f => ({
        ...f,
        markers: f.markers.map(m =>
          m.id === desk.id
            ? { ...m, color, data: { booked } satisfies DeskData }
            : m
        ),
      })),
    }));
  }
}
