import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { History } from '@vuestra/components/history';
import {
  createId,
  InkStroke,
  VpInkSurface,
  InkTool,
  VpInkToolbar,
} from '@vuestra/pro/ink';
import { DemoComponents } from '../../../../components/demo-components';

/** A sine wave, so the surface isn't empty at first. */
function demoStroke(): InkStroke {
  const points: number[] = [];
  for (let x = 0; x <= 360; x += 6) {
    points.push(40 + x, 110 + Math.sin(x / 30) * 40, 0.5);
  }
  return { id: createId(), pen: 'pen', color: '#2563eb', width: 2.5, points };
}

@Component({
  imports: [Button, DemoComponents, VpInkSurface, VpInkToolbar],
  template: `
    <demo-container>
      <demo-title>Ink Components</demo-title>
      <demo-description>
        <code>vp-ink-surface</code> is a transparent handwriting layer with
        pressure-sensitive pens, a highlighter and a stroke eraser. Place it
        over any content; it only captures input while a drawing tool is active.
        <code>vp-ink-toolbar</code> switches tools and holds the pen settings,
        which are shared by all surfaces and remembered across sessions.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="mb-3 flex items-center gap-2">
          <vp-ink-toolbar
            [canRedo]="history.canRedo()"
            [canUndo]="history.canUndo()"
            [(tool)]="tool"
            (redo)="redo()"
            (undo)="undo()"
          />
          <span class="grow"></span>
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            [disabled]="strokes().length === 0"
            (click)="clear()"
          >
            Clear
          </button>
        </div>
        @defer (on idle) {
          <div class="relative h-64 rounded-lg border">
            <p class="text-muted-foreground p-4 text-sm">
              Pick the pen or highlighter and write here. Select the active pen
              again for colors and widths.
            </p>
            <vp-ink-surface
              [strokes]="strokes()"
              [tool]="tool()"
              (strokesChange)="onStrokes($event)"
            />
          </div>
        } @placeholder {
          <div class="h-64 rounded-lg border"></div>
        }
        <p class="text-muted-foreground mt-2 text-xs">
          {{ strokes().length }} stroke(s), tool: {{ tool() }}
        </p>
      </demo-section>

      <demo-section id="scaled" title="Scaled Surface">
        <p class="mb-3 text-sm">
          Strokes are stored in the surface's own unit space and mapped with
          <code>scale</code> and <code>offsetX/Y</code> (<code
            >screen = unit × scale + offset</code
          >). The same strokes as above at half size:
        </p>
        @defer (on idle) {
          <div class="relative h-32 rounded-lg border">
            <vp-ink-surface [scale]="0.5" [strokes]="strokes()" />
          </div>
        } @placeholder {
          <div class="h-32 rounded-lg border"></div>
        }
      </demo-section>

      <demo-section id="history" title="Undo & Redo">
        <p class="text-sm">
          The surface emits the complete new stroke list on every change and
          leaves undo to its parent. <code>History&lt;T&gt;</code> from
          <code>&#64;vuestra/components/history</code> is a small undo stack of
          immutable snapshots: call <code>record(previous)</code> before each
          change and feed <code>canUndo</code>/<code>canRedo</code> to the
          toolbar, as this page does.
        </p>
      </demo-section>

      <api-docs>
        <h4>vp-ink-surface</h4>
        <ul>
          <li>
            <code>strokes</code>: InkStroke[] - Strokes to show (required)
          </li>
          <li>
            <code>tool</code>: InkTool - Active tool; only <code>pen</code>,
            <code>highlighter</code> and <code>eraser</code> capture input
            (default 'select')
          </li>
          <li>
            <code>scale</code>, <code>offsetX</code>, <code>offsetY</code>:
            number - Mapping between units and screen pixels
          </li>
          <li>
            <code>touchPanMode</code>: 'scroll' | 'emit' - What fingers do while
            they shouldn't draw (default 'scroll')
          </li>
          <li>
            <code>(strokesChange)</code>: InkStroke[] - Emitted after each
            stroke or erase
          </li>
          <li>
            <code>(touchPan)</code>: {{ '{' }} dx, dy {{ '}' }} - Finger pan
            when <code>touchPanMode</code> is 'emit'
          </li>
        </ul>
        <h4>vp-ink-toolbar</h4>
        <ul>
          <li>
            <code>tools</code>: InkTool[] - Offered tools (default select, pen,
            highlighter, eraser)
          </li>
          <li><code>[(tool)]</code>: InkTool - Active tool</li>
          <li>
            <code>showHistory</code>, <code>canUndo</code>,
            <code>canRedo</code>: boolean - Undo/redo buttons
          </li>
          <li><code>(undo)</code>, <code>(redo)</code>: void</li>
        </ul>
        <h4>Other exports</h4>
        <ul>
          <li>
            <code>InkPreferences</code> - Pen settings and stylus mode
            (<code>auto</code>: fingers pan once a stylus was used)
          </li>
          <li>
            <code>createId</code>, <code>strokeBounds</code>,
            <code>unionBounds</code>, <code>strokeOutline</code> and render
            helpers
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class InkDocs {
  protected readonly tool = signal<InkTool>('pen');
  protected readonly strokes = signal<InkStroke[]>([demoStroke()]);
  protected readonly history = new History<InkStroke[]>();

  protected onStrokes(strokes: InkStroke[]) {
    this.history.record(this.strokes());
    this.strokes.set(strokes);
  }

  protected clear() {
    this.onStrokes([]);
  }

  protected undo() {
    const previous = this.history.undo(this.strokes());
    if (previous) {
      this.strokes.set(previous);
    }
  }

  protected redo() {
    const next = this.history.redo(this.strokes());
    if (next) {
      this.strokes.set(next);
    }
  }
}
