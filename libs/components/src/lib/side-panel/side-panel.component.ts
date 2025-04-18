import {
  animate,
  animation,
  AnimationEvent,
  style,
  transition,
  trigger,
  useAnimation,
} from '@angular/animations';
import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  Renderer2,
} from '@angular/core';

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
  templateUrl: './side-panel.component.html',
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
  appendTo = input<string>('body');
  position = input<SidePanelPosition>('left');
  opened = input(false, { transform: val => !!val });

  document = inject(DOCUMENT);
  el = inject(ElementRef);
  renderer = inject(Renderer2);

  transformOptions = computed(() => {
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
  transitionOptions = computed(() => '150ms cubic-bezier(0, 0, 0.2, 1)');

  container: HTMLDivElement | null = null;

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
}
