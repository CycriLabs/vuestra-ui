import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { EmptyState } from '@eam-js/components/empty-state';
import { map } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, EmptyState],
  template: `
    <demo-container>
      <demo-title>Empty states</demo-title>
      <demo-description>
        The <code>eamx-empty-state</code> component is used to indicate that a
        list is empty or that no search results were found.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-empty-state
          headline="Whoops, 404"
          image="images/404.svg"
          text="The page you were looking for does not exist"
          title="Page not found"
        />
      </demo-section>

      <demo-section id="text-content" title="Text Content">
        <eamx-empty-state
          headline="No Messages Yet"
          text="You haven't received any messages yet. When you do, they'll appear here."
          title="Check back later."
        />
      </demo-section>

      <demo-section id="media" title="Media">
        <eamx-empty-state
          icon="search"
          text="Try adjusting your search terms or filters. Sometimes less specific terms or broader queries can help you find what you're looking for."
          title="We couldn't find a match."
        />
      </demo-section>

      <demo-section id="actions" title="Actions">
        <eamx-empty-state
          actionText="Retry Request"
          image="images/error.svg"
          text="There might be a problem with your connection or our servers. Please check your internet connection or try again later. We appreciate your patience."
          title="Something Went Wrong"
          (actionClick)="onClickAction()"
        />
      </demo-section>

      <demo-section id="slots" title="Slots">
        <eamx-empty-state bgColor="#f8f9fa" justify="center" size="large">
          <div slot="media">
            <img
              alt="Custom illustration"
              src="/assets/custom-illustration.svg"
            />
          </div>

          <div slot="headline">
            <h2>Custom Headline</h2>
          </div>

          <div slot="title">
            <h3>Custom Title</h3>
          </div>

          <div slot="text">
            <p>Custom descriptive text with <strong>emphasis</strong></p>
          </div>

          <div>
            <!-- Default slot content -->
            <p>Additional content in the main area</p>
          </div>

          <div slot="actions">
            <button>Primary Action</button>
            <button>Secondary Action</button>
          </div>
        </eamx-empty-state>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>styleClass</code>: string - Additional CSS classes to apply
          </li>
          <li><code>style</code>: object - Inline styles to apply</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateDocs {
  private readonly labelControl = new FormControl('John Doe');

  protected readonly options = inject(FormBuilder).group({
    label: this.labelControl,
  });

  protected readonly label = toSignal(
    this.labelControl.valueChanges.pipe(map(v => v || 'John Doe')),
    { initialValue: 'John Doe' }
  );

  onClickAction() {
    alert('You clicked the action button');
  }
}
