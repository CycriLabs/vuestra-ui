import { NgTemplateOutlet } from '@angular/common';
import {
  ApplicationRef,
  Component,
  computed,
  createComponent,
  EnvironmentInjector,
  inject,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FeatureShellSlot, FeatureShellSlots } from '../feature-shell-slots';

/**
 * Lets pages register their shell slots while they are tested without a
 * `vx-feature-shell-container`.
 */
export function provideFeatureShellSlotsTesting() {
  return [FeatureShellSlots];
}

@Component({
  selector: 'vx-feature-shell-slot-outlet',
  imports: [NgTemplateOutlet],
  template: `<ng-container [ngTemplateOutlet]="template() ?? null" />`,
})
class FeatureShellSlotOutlet {
  readonly slot = input.required<FeatureShellSlot>();

  private readonly slots = inject(FeatureShellSlots);
  protected readonly template = computed(() => this.slots[this.slot()]());
}

/**
 * Renders the template registered for `slot` into the document, as the
 * feature shell would, and keeps it up to date while the page under test
 * registers or removes it. Returns the element that holds the slot.
 */
export function renderFeatureShellSlot(slot: FeatureShellSlot) {
  // a second fixture would remove the root element of the page under test
  const outlet = createComponent(FeatureShellSlotOutlet, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
  });
  outlet.setInput('slot', slot);
  TestBed.inject(ApplicationRef).attachView(outlet.hostView);
  outlet.changeDetectorRef.detectChanges();

  const host = outlet.location.nativeElement as HTMLElement;
  document.body.appendChild(host);
  return host;
}
