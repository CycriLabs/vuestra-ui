import { Component, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  maxLength,
  minLength,
  readonly,
} from '@angular/forms/signals';
import { Checkbox } from '@vuestra/components/checkbox';
import { FormFieldImports } from '@vuestra/components/form-field';
import { TagInput } from '@vuestra/components/tag-input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Checkbox, DemoComponents, FormField, FormFieldImports, TagInput],
  template: `
    <demo-container>
      <demo-title>Tag Input</demo-title>
      <demo-description>
        <code>vx-tag-input</code> edits a list of tags as removable
        <code>vx-tag</code>s. Type and press Enter or a separator (comma by
        default) to add a tag; Backspace in the empty field removes the last
        one. It implements <code>FormValueControl&lt;string[]&gt;</code>, so it
        can be bound with <code>[(value)]</code> or <code>[formField]</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-tag-input class="max-w-md" [(value)]="basic" />
        <p class="text-muted-foreground text-xs">
          Tags: {{ basic().join(', ') || 'none' }}
        </p>
      </demo-section>

      <demo-section id="suggestions" title="Suggestions and Normalizing">
        <p>
          <code>suggestions</code> are offered while typing.
          <code>separators</code>, <code>normalize</code> and
          <code>prefix</code> adapt it, here to hashtags: space adds a tag, a
          leading <code>#</code> is dropped, tags are lower case.
        </p>
        <vx-tag-input
          ariaLabel="Hashtags"
          class="max-w-md"
          prefix="#"
          [normalize]="toHashtag"
          [separators]="[',', ' ']"
          [suggestions]="knownTags"
          [(value)]="hashtags"
        />
      </demo-section>

      <demo-section id="signal-forms" title="Signal Forms">
        <p>
          With <code>[formField]</code> the field state applies: here
          <code>minLength()</code> and <code>maxLength()</code> on the array,
          <code>disabled()</code> and <code>readonly()</code>. Inside
          <code>vx-form-field</code>, a label with <code>for</code> names the
          text field.
        </p>
        <vx-form-field class="max-w-md">
          <label for="skills" vxLabel>Skills</label>
          <vx-tag-input id="skills" [formField]="skillsForm.skills" />
          <vx-hint>1 to 5 skills.</vx-hint>
        </vx-form-field>

        <ng-template demo-controls>
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox id="skills-disabled" [(checked)]="skillsDisabled" />
              <label for="skills-disabled">Disabled</label>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox id="skills-readonly" [(checked)]="skillsReadonly" />
              <label for="skills-readonly">Read-only</label>
            </div>
          </div>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>value</code>: model&lt;string[]&gt; - The tags; with
            <code>[formField]</code> the field value
          </li>
          <li>
            <code>suggestions</code>: string[] - Offered while typing; the added
            tags are left out
          </li>
          <li>
            <code>separators</code>: string[] - Characters that add the typed
            tag besides Enter (default: <code>[',']</code>)
          </li>
          <li>
            <code>normalize</code>: (text: string) =&gt; string | null - Turns
            the text into a tag, <code>null</code> drops it (default: trims)
          </li>
          <li><code>prefix</code>: string - Shown before each tag, e.g. #</li>
          <li><code>placeholder</code>: string - "Add tag…" by default</li>
          <li>
            <code>disabled</code>, <code>readonly</code>,
            <code>required</code> - Set by <code>[formField]</code>
          </li>
          <li>
            <code>id</code>, <code>ariaLabel</code>,
            <code>ariaLabelledby</code>, <code>ariaDescribedby</code> - Set on
            the text field
          </li>
          <li>
            <code>touch</code>: output&lt;void&gt; - The text field was left;
            marks the field as touched
          </li>
          <li>
            <code>commit()</code> - Adds the typed text as a tag, e.g. before
            submitting; leaving the field does it, too
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class TagInputDocs {
  protected readonly basic = signal(['angular', 'signals']);
  protected readonly hashtags = signal<string[]>(['idea']);
  protected readonly knownTags = ['idea', 'todo', 'urgent', 'later', 'review'];
  protected readonly toHashtag = (text: string) =>
    text.trim().replace(/^#+/, '').toLowerCase() || null;

  protected readonly skillsDisabled = signal(false);
  protected readonly skillsReadonly = signal(false);
  protected readonly skillsForm = form(
    signal({ skills: [] as string[] }),
    path => {
      minLength(path.skills, 1, { message: 'Please add at least one skill.' });
      maxLength(path.skills, 5, { message: 'Please add at most 5 skills.' });
      disabled(path.skills, () => this.skillsDisabled());
      readonly(path.skills, () => this.skillsReadonly());
    }
  );
}
