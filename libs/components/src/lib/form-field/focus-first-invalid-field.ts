import { FieldTree, FormFieldBinding } from '@angular/forms/signals';

/**
 * Focuses the first control in DOM order that is bound to an invalid field of
 * the given field tree. Meant to be used as `onInvalid` submission handler:
 *
 * ```ts
 * form(model, schema, {
 *   submission: { action, onInvalid: focusFirstInvalidField },
 * });
 * ```
 */
export function focusFirstInvalidField<T>(field: FieldTree<T>) {
  field()
    .errorSummary()
    .flatMap(error => error.fieldTree().formFieldBindings())
    .reduce<FormFieldBinding | undefined>(
      (first, binding) =>
        !first ||
        first.element.compareDocumentPosition(binding.element) &
          Node.DOCUMENT_POSITION_PRECEDING
          ? binding
          : first,
      undefined
    )
    ?.focus();
}
