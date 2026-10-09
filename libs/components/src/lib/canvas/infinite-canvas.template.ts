/** Template of {@link InfiniteCanvas}, kept separately for readability. */
export const INFINITE_CANVAS_TEMPLATE = `
    <ng-container *transloco="let t; prefix: 'canvas'">
      <div
        class="pointer-events-none absolute inset-0"
        [style.background-image]="gridImage"
        [style.background-position]="gridPosition()"
        [style.background-size]="gridSize()"
      ></div>
      <div
        class="absolute top-0 left-0 origin-top-left"
        [style.transform]="layerTransform()"
      >
        @for (item of draft().items; track item.id) {
          <canvas-item-view
            [editing]="editing() === item.id"
            [imageSrc]="imageSrc(item)"
            [item]="item"
            [linkIcon]="linkIcon()"
            [selected]="selection().has(item.id)"
            [title]="itemTitle(item)"
            (editEnd)="stopEditing()"
            (textChange)="onTextChange(item.id, $event)"
          />
        }
      </div>
      <ink-surface
        touchPanMode="emit"
        [offsetX]="viewport().x"
        [offsetY]="viewport().y"
        [scale]="viewport().zoom"
        [strokes]="draft().strokes"
        [tool]="tool()"
        (strokesChange)="onStrokes($event)"
        (touchPan)="panBy($event.dx, $event.dy)"
      />
      @if (selectionFrame(); as frame) {
        <div
          class="border-primary pointer-events-none absolute rounded border border-dashed"
          [style.height.px]="frame.h"
          [style.left.px]="frame.x"
          [style.top.px]="frame.y"
          [style.width.px]="frame.w"
        ></div>
      }
      @if (marquee(); as rect) {
        <div
          class="border-primary bg-primary/10 pointer-events-none absolute border"
          [style.height.px]="rect.h"
          [style.left.px]="rect.x"
          [style.top.px]="rect.y"
          [style.width.px]="rect.w"
        ></div>
      }
      @if (contextBar(); as bar) {
        <canvas-context-bar
          [activeColor]="bar.color"
          [hasText]="bar.hasText"
          [style.left.px]="bar.x"
          [style.top.px]="bar.y"
          (colorChange)="setColor($event)"
          (deleteSelection)="removeSelection()"
          (duplicate)="duplicateSelection()"
          (fontSize)="changeFontSize($event)"
          (front)="bringSelectionToFront()"
        />
      }
      <canvas-zoom-controls
        [zoom]="viewport().zoom"
        (fit)="fit()"
        (resetZoom)="zoomTo(1)"
        (zoomIn)="zoomBy(1.25)"
        (zoomOut)="zoomBy(0.8)"
      />
      <span class="sr-only">{{ t('label') }}</span>
    </ng-container>
  `;
