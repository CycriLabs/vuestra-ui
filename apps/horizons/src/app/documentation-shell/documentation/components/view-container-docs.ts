import { Component, computed, signal } from '@angular/core';
import { NotificationBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@vuestra/components/view-container';
import { DemoComponents } from '../../../../components/demo-components';

type DemoState = 'loading' | 'loaded' | 'empty' | 'error';

const STATES: Record<DemoState, ViewState<string[]>> = {
  loading: { loading: true },
  loaded: {
    loaded: true,
    data: ['Kick-off meeting', 'Define the milestones', 'Staff the team'],
  },
  empty: { loaded: true, data: [] },
  error: { loaded: true, error: 'The tasks could not be loaded.' },
};

@Component({
  imports: [
    DemoComponents,
    NotificationBox,
    SelectButtonImports,
    SkeletonDirective,
    ViewContainerComponent,
  ],
  template: `
    <demo-container>
      <demo-title>View Container Component</demo-title>
      <demo-description>
        The <code>vx-view-container</code> directive renders one of four
        templates for the state of loaded data: loading, error, the data, or
        empty. The state is a <code>ViewState</code>, e.g. from a store.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-select-button
          aria-label="State"
          class="mb-4"
          [items]="stateNames"
          [(value)]="state"
        />

        <vx-view-container
          [emptyTmp]="emptyTmp"
          [errorTmp]="errorTmp"
          [loadingTmp]="loadingTmp"
          [view]="view()"
          [viewTmp]="viewTmp"
        >
          <ng-template #viewTmp let-view>
            <ul class="list-disc ps-5 text-sm">
              @for (task of view.data; track task) {
                <li>{{ task }}</li>
              }
            </ul>
          </ng-template>
          <ng-template #emptyTmp>
            <vx-notification-box type="info">No tasks yet.</vx-notification-box>
          </ng-template>
          <ng-template #loadingTmp>
            <div
              *vxSkeleton="true; repeat: 3; type: 'text'; width: 'rand'"
            ></div>
          </ng-template>
          <ng-template #errorTmp let-view>
            <vx-notification-box type="error">
              {{ view.error }}
            </vx-notification-box>
          </ng-template>
        </vx-view-container>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>view</code>: ViewState&lt;T&gt; | null (required) - The state;
            nothing is rendered for <code>null</code>
          </li>
          <li><code>loadingTmp</code> - Shown while <code>loading</code></li>
          <li>
            <code>errorTmp</code> - Shown for an <code>error</code> when not
            loading
          </li>
          <li>
            <code>viewTmp</code> - Shown when <code>loaded</code> with
            <code>data</code>; an empty array counts as no data
          </li>
          <li>
            <code>emptyTmp</code> - Shown when <code>loaded</code> without data
          </li>
          <li>
            Each template gets the state as <code>let-view</code> (implicit) or
            <code>let-v="view"</code>.
          </li>
        </ul>
        <p class="mt-2">
          <code>ViewState&lt;T&gt;</code>: <code>data</code>,
          <code>loading</code>, <code>loaded</code> and <code>error</code>
          (the message), all optional.
        </p>
        <p class="mt-2">
          For new code, a <code>resource</code> with <code>&#64;if</code> on
          <code>isLoading()</code>, <code>error()</code> and
          <code>hasValue()</code> does the same without a store.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Put the container in a region with
            <code>aria-busy</code> while loading, so screen readers announce the
            content once it is there.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class ViewContainerDocs {
  protected readonly stateNames: DemoState[] = [
    'loading',
    'loaded',
    'empty',
    'error',
  ];
  protected readonly state = signal<DemoState>('loaded');
  protected readonly view = computed(() => STATES[this.state()]);
}
