import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { VxError } from '@eam-js/components/form-field';

/**
 * Label, hint and error around a control that `vx-form-field` cannot host,
 * because it is not bound via `[formField]` (file upload, tags, interactive
 * date picker).
 */
@Component({
  selector: 'form-block-field',
  imports: [VxError],
  template: `
    <ng-content />
    @if (error(); as message) {
      <vx-error>{{ message }}</vx-error>
    } @else {
      <ng-content select="vx-hint" />
    }
  `,
  host: {
    class: 'group/form-field block space-y-2',
    '[attr.data-invalid]': 'error() ? "" : null',
  },
})
export class FormBlockField {
  readonly field = input.required<FieldTree<unknown>>();

  protected readonly error = computed(() => {
    const state = this.field()();
    if (!state.invalid() || !state.touched()) {
      return null;
    }
    return state.errors()[0]?.message ?? 'Please enter a valid value.';
  });
}
