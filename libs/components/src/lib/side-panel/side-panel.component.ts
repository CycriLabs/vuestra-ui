import {
  animate,
  animation,
  AnimationEvent,
  style,
  transition,
  trigger,
  useAnimation,
} from '@angular/animations';
import { CdkDragMove, DragDropModule } from '@angular/cdk/drag-drop';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  inject,
  input,
  linkedSignal,
  OnDestroy,
  Renderer2,
} from '@angular/core';
import { WINDOW } from '@eam-js/core/common';

const defaultHeight = 400;
const defaultWidth = 400;

const showAnimation = animation([
  style({ transform: '{{transform}}', opacity: 0 }),
  animate('{{transition}}'),
]);

const hideAnimation = animation([
  animate('{{transition}}', style({ transform: '{{transform}}', opacity: 0 })),
]);

export type SidePanelPosition = 'left' | 'right' | 'top' | 'bottom';

@Component({
  selector: 'eamx-side-panel',
  imports: [DragDropModule],
  template: `
    @if (opened()) {
      <div class="eamx-side-panel-container position-absolute">
        <div
          cdkDrag
          class="resizer"
          [class]="locationClass()"
          [style]="resizerStyle()"
          (cdkDragMoved)="onDragMoved($event)"
        ></div>
        <div
          class="side-panel position-absolute overflow-auto"
          [@state]="{
            value: 'visible',
            params: {
              transform: transformOptions(),
              transition: transitionOptions(),
            },
          }"
          [class]="locationClass()"
          [style]="panelStyle()"
          (@state.start)="onAnimationStart($event)"
        >
          <ng-content />
        </div>
      </div>
    }
  `,
  styleUrl: './side-panel.component.scss',
  animations: [
    trigger('state', [
      transition('void => visible', [useAnimation(showAnimation)]),
      transition('visible => void', [useAnimation(hideAnimation)]),
    ]),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelComponent implements OnDestroy {
  readonly appendTo = input<string>('body');
  readonly position = input<SidePanelPosition>('left');
  readonly opened = input(false, { transform: booleanAttribute });
  readonly height = input<number>(defaultHeight);
  readonly width = input<number>(defaultWidth);

  private readonly window = inject(WINDOW);
  private readonly document = inject(DOCUMENT);
  private readonly renderer = inject(Renderer2);

  protected readonly currentHeight = linkedSignal(this.height);
  protected readonly currentWidth = linkedSignal(this.width);

  protected readonly transformOptions = computed(() => {
    switch (this.position()) {
      case 'left':
        return 'translate3d(-100%, 0px, 0px)';
      case 'right':
        return 'translate3d(100%, 0px, 0px)';
      case 'bottom':
        return 'translate3d(0px, 100%, 0px)';
      case 'top':
        return 'translate3d(0px, -100%, 0px)';
      default:
        return 'translate3d(-100%, 0px, 0px)';
    }
  });
  protected readonly transitionOptions = computed(
    () => '150ms cubic-bezier(0, 0, 0.2, 1)'
  );
  protected readonly locationClass = computed(() => ({
    left: this.position() === 'left',
    right: this.position() === 'right',
    top: this.position() === 'top',
    bottom: this.position() === 'bottom',
  }));
  protected readonly resizerStyle = computed(() => ({
    right: this.position() === 'right' ? `${this.currentWidth()}px` : null,
    left: this.position() === 'left' ? `${this.currentWidth()}px` : null,
    top: this.position() === 'top' ? `${this.currentHeight()}px` : null,
    bottom: this.position() === 'bottom' ? `${this.currentHeight()}px` : null,
  }));
  protected readonly panelStyle = computed(() => ({
    width:
      this.position() === 'left' || this.position() === 'right'
        ? `${this.currentWidth()}px`
        : null,
    height:
      this.position() === 'top' || this.position() === 'bottom'
        ? `${this.currentHeight()}px`
        : null,
  }));

  private container: HTMLDivElement | null = null;

  ngOnDestroy() {
    this.removeContainer();
    this.container = null;
  }

  onAnimationStart(event: AnimationEvent) {
    if (event.toState === 'visible') {
      this.container = (event.element?.parentElement as HTMLDivElement) ?? null;
      this.appendContainer();
    }
  }

  appendContainer() {
    const element =
      this.document.getElementById(this.appendTo()) || this.document.body;
    this.renderer.appendChild(element, this.container);
  }

  removeContainer() {
    if (!this.container) {
      return;
    }

    const element =
      this.document.getElementById(this.appendTo()) || this.document.body;
    this.renderer.removeChild(element, this.container);
  }

  onDragMoved(event: CdkDragMove) {
    if (this.position() === 'right' || this.position() === 'left') {
      const innerWidth = this.window.innerWidth;
      const width =
        this.position() === 'right'
          ? Math.max(innerWidth - event.pointerPosition.x, defaultWidth)
          : Math.max(event.pointerPosition.x, defaultWidth);
      this.currentWidth.set(Math.min(width, innerWidth));
    } else if (this.position() === 'bottom' || this.position() === 'top') {
      const innerHeight = this.window.innerHeight;
      const height =
        this.position() === 'bottom'
          ? Math.max(innerHeight - event.pointerPosition.y, defaultHeight)
          : Math.max(event.pointerPosition.y, defaultHeight);
      this.currentHeight.set(Math.min(height, innerHeight));
    }

    // Reset transform so the resizer stays positioned at the sidebar edge
    const element = event.source.element.nativeElement;
    element.style.transform = 'none';
  }
}
