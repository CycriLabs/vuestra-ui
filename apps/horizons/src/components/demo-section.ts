import { CdkDrag, CdkDragMove } from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  input,
  linkedSignal,
  TemplateRef,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

@Directive({ selector: '[demo-controls], [demoControls]' })
export class DemoControls {}

@Component({
  selector: 'demo-section',
  imports: [NgTemplateOutlet, RouterLink, CdkDrag],
  template: `
    @if (title()) {
      <h3 class="demo-section-title">
        {{ title() }}
        <a class="cursor-pointer" routerLink="." [fragment]="id()" [id]="id()">
          #
        </a>
      </h3>
    }

    <div class="demo-section-wrapper" [style.width.px]="currentWidth()">
      <div class="rounded-xl border p-4">
        <ng-content />
      </div>

      <div
        cdkDrag
        cdkDragLockAxis="x"
        class="resize-handle"
        (cdkDragEnded)="onDragEnded()"
        (cdkDragMoved)="onDragMoved($event)"
      >
        <div class="resize-indicator"></div>
      </div>
    </div>

    @if (controlsContent()) {
      <div class="rounded-xl border p-4">
        <ng-container *ngTemplateOutlet="controlsContent()" />
      </div>
    }
  `,
  styles: `
    .demo-section-title {
      a {
        display: none;
      }

      &:hover {
        > a {
          display: inline;
        }
      }
    }

    .demo-section-wrapper {
      position: relative;

      .demo-section h3 {
        margin-top: 0;
        margin-bottom: 16px;
        color: #374151;
        font-weight: 600;
      }

      .demo-section h4 {
        margin-bottom: 8px;
        color: #6b7280;
        font-size: 14px;
        font-weight: 500;
      }

      .resize-handle {
        display: flex;
        align-items: center;
        cursor: ew-resize;
        inset-block: 0;
        position: absolute;
        padding: 8px;
        left: 100%;
      }

      .resize-indicator {
        border-radius: 4px;
        width: 6px;
        height: 32px;
        background-color: oklch(70.7% 0.022 261.325);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col gap-4',
  },
})
export class DemoSection {
  private readonly defaultWidth = linkedSignal(() => this.width());
  protected readonly currentWidth = linkedSignal(() => this.defaultWidth());

  readonly controlsContent = contentChild(DemoControls, { read: TemplateRef });

  readonly title = input.required<string>();
  readonly id = input.required<string>();
  readonly width = input(800);

  readonly widthChanged = outputFromObservable(toObservable(this.currentWidth));

  onDragMoved(event: CdkDragMove) {
    const newWidth = Math.min(
      1280,
      Math.max(360, this.defaultWidth() + event.distance.x)
    );
    this.currentWidth.set(newWidth);

    // Reset transform so the resizer stays positioned at the sidebar edge
    const element = event.source.element.nativeElement;
    element.style.transform = 'none';
  }

  onDragEnded() {
    this.defaultWidth.set(this.currentWidth());
  }
}
