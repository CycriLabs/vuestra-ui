import { FocusMonitor } from '@angular/cdk/a11y';
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTooltipConfig } from './default-config.providers';
import { Tooltip } from './tooltip';

@Component({
  imports: [Tooltip],
  template: `
    <button
      #tooltip="eamxTooltip"
      [eamxTooltip]="message()"
      [eamxTooltipDisabled]="disabled()"
    >
      Trigger
    </button>
    <button
      class="template-trigger"
      eamxTooltipContext="World"
      [eamxTooltip]="richTooltip"
    >
      Template trigger
    </button>
    <ng-template #richTooltip let-name>Hello {{ name }}</ng-template>
  `,
})
class TooltipHost {
  readonly message = signal<string | undefined>('Save changes');
  readonly disabled = signal(false);
}

describe('Tooltip', () => {
  let fixture: ComponentFixture<TooltipHost>;
  let trigger: HTMLButtonElement;
  let overlayContainer: HTMLElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [TooltipHost],
      providers: [provideTooltipConfig({ showDelay: 200 })],
    }).compileComponents();

    fixture = TestBed.createComponent(TooltipHost);
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('button');
    overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function flush(ms = 0) {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  }

  function tooltipElement(): HTMLElement | null {
    return overlayContainer.querySelector('[role="tooltip"]');
  }

  function waitForHideAnimation() {
    flush(500);
  }

  it('should show the tooltip after the show delay on pointer enter', () => {
    trigger.dispatchEvent(new Event('pointerenter'));
    flush(100);
    expect(tooltipElement()).toBeNull();

    flush(100);
    expect(tooltipElement()?.textContent).toContain('Save changes');
    expect(trigger.getAttribute('data-state')).toBe('open');
  });

  it('should hide the tooltip on pointer leave', () => {
    trigger.dispatchEvent(new Event('pointerenter'));
    flush(200);
    expect(tooltipElement()).toBeTruthy();

    trigger.dispatchEvent(new Event('pointerleave'));
    flush(100);
    expect(tooltipElement()?.getAttribute('data-state')).toBe('closed');

    waitForHideAnimation();
    expect(tooltipElement()).toBeNull();
    expect(trigger.getAttribute('data-state')).toBe('closed');
  });

  it('should not show the tooltip if the pointer leaves before the delay', () => {
    trigger.dispatchEvent(new Event('pointerenter'));
    flush(100);
    trigger.dispatchEvent(new Event('pointerleave'));
    flush(500);

    expect(tooltipElement()).toBeNull();
  });

  it('should show immediately when focused via keyboard and hide on blur', () => {
    const focusMonitor = TestBed.inject(FocusMonitor);
    focusMonitor.focusVia(trigger, 'keyboard');
    flush();
    expect(tooltipElement()).toBeTruthy();

    trigger.blur();
    flush();
    waitForHideAnimation();
    expect(tooltipElement()).toBeNull();
  });

  it('should hide on escape', () => {
    trigger.dispatchEvent(new Event('pointerenter'));
    flush(200);

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { keyCode: 27 } as KeyboardEventInit)
    );
    flush();
    waitForHideAnimation();

    expect(tooltipElement()).toBeNull();
  });

  it('should not show when disabled', () => {
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    trigger.dispatchEvent(new Event('pointerenter'));
    flush(200);

    expect(tooltipElement()).toBeNull();
  });

  it('should not show without a message', () => {
    fixture.componentInstance.message.set('  ');
    fixture.detectChanges();

    trigger.dispatchEvent(new Event('pointerenter'));
    flush(200);

    expect(tooltipElement()).toBeNull();
  });

  it('should update the message of an open tooltip', () => {
    trigger.dispatchEvent(new Event('pointerenter'));
    flush(200);

    fixture.componentInstance.message.set('Discard changes');
    fixture.detectChanges();

    expect(tooltipElement()?.textContent).toContain('Discard changes');
  });

  it('should describe the trigger for assistive technology', () => {
    const describedBy = trigger.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? '')?.textContent).toBe(
      'Save changes'
    );
  });

  it('should render template content with context', () => {
    const templateTrigger: HTMLElement =
      fixture.nativeElement.querySelector('.template-trigger');
    templateTrigger.dispatchEvent(new Event('pointerenter'));
    flush(200);

    expect(tooltipElement()?.textContent).toContain('Hello World');
  });

  it('should support programmatic toggling', () => {
    const tooltip = fixture.debugElement.children[0].injector.get(Tooltip);
    tooltip.toggle();
    flush();
    expect(tooltip.isOpen()).toBe(true);
    expect(tooltipElement()).toBeTruthy();

    tooltip.toggle();
    flush();
    waitForHideAnimation();
    expect(tooltip.isOpen()).toBe(false);
    expect(tooltipElement()).toBeNull();
  });
});
