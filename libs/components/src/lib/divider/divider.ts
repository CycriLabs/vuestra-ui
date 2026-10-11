import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  selector: 'vx-divider',
  template: `
    <hr
      [attr.aria-orientation]="ariaOrientation()"
      [attr.role]="role()"
      [class]="dividerClasses()"
      [style]="dividerStyles()"
    />
  `,
  styles: `
    .vx-divider {
      display: block;
      flex: 1 1 100%;
      height: 0px;
      max-height: 0px;
      opacity: var(--vx-border-opacity, 0.12);
      transition: inherit;
      border-style: solid;
      border-width: thin 0 0 0;
      margin: 0;
    }

    .vx-divider--vertical {
      align-self: stretch;
      border-width: 0 thin 0 0;
      display: inline-flex;
      height: auto;
      margin-left: -1px;
      max-height: 100%;
      max-width: 0px;
      vertical-align: text-bottom;
      width: 0px;
    }

    .vx-divider--inset:not(.vx-divider--vertical) {
      max-width: calc(100% - 72px);
      margin-inline-start: 72px;
    }

    .vx-divider--inset.vx-divider--vertical {
      margin-bottom: 8px;
      margin-top: 8px;
      max-height: calc(100% - 16px);
    }

    .vx-divider__wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .vx-divider__wrapper--vertical {
      flex-direction: column;
      height: 100%;
    }

    .vx-divider__wrapper--vertical .vx-divider {
      margin: 0 auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Divider {
  readonly color = input<string>();
  readonly inset = input(false, { transform: booleanAttribute });
  readonly length = input<string | number>();
  readonly opacity = input<string | number>(1);
  readonly thickness = input<string | number>(1);
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly role = input<string>('separator');

  // Computed properties for styling and classes
  readonly dividerClasses = computed(() => {
    const classes = ['vx-divider'];

    if (this.vertical()) {
      classes.push('vx-divider--vertical');
    }

    if (this.inset()) {
      classes.push('vx-divider--inset');
    }

    return classes.join(' ');
  });

  readonly wrapperClasses = computed(() => {
    const classes = ['vx-divider__wrapper'];

    if (this.vertical()) {
      classes.push('vx-divider__wrapper--vertical');
    }

    if (this.inset()) {
      classes.push('vx-divider__wrapper--inset');
    }

    return classes.join(' ');
  });

  readonly dividerStyles = computed(() => {
    const styles: Record<string, string> = {};

    const color = this.color();
    if (color) {
      styles['border-color'] = color;
    }

    const length = this.length();
    if (length) {
      const lengthValue = typeof length === 'number' ? `${length}px` : length;
      styles[this.vertical() ? 'height' : 'width'] = lengthValue;
    }

    const thickness = this.thickness();
    if (thickness) {
      const thicknessValue =
        typeof thickness === 'number' ? `${thickness}px` : thickness;
      styles[this.vertical() ? 'border-right-width' : 'border-top-width'] =
        thicknessValue;
    }

    const opacity = this.opacity();
    if (opacity) {
      styles['--vx-border-opacity'] = opacity.toString();
    }

    return styles;
  });

  readonly ariaOrientation = computed(() => {
    const roleValue = this.role();
    if (!roleValue || roleValue === 'separator') {
      return this.vertical() ? 'vertical' : 'horizontal';
    }
    return undefined;
  });
}
