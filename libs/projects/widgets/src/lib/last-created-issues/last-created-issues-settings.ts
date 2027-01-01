import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { FormFieldImports } from '@vuestra/components/form-field';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select, SelectScrollToEndEvent } from '@vuestra/components/select';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WidgetConfig, WidgetSettings } from '@vuestra/dashboard/widgets';
import { ProjectDto } from '@vuestra/projects/api';
import {
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { provideProjectsWidgetsI18nScope } from '../i18n';
import {
  chosenProjectOptions,
  LastCreatedIssuesConfig,
  projectSlugOf,
} from './config';

const PAGE_SIZE = 20;

/** Asks for the project, out of all projects the user may read. */
@Component({
  selector: 'last-created-issues-settings',
  imports: [TranslocoDirective, ApiErrorBox, Button, FormFieldImports, Select],
  template: `
    <ng-container
      *transloco="let t; prefix: 'projectsWidgets.lastCreatedIssues'"
    >
      <vx-form-field>
        <label for="widget-project" vxLabel>{{ t('project') }}</label>
        <vx-select
          bindLabel="title"
          id="widget-project"
          required
          [clearable]="false"
          [filterLocally]="false"
          [items]="projectsQuery.data()?.data ?? []"
          [loading]="projectsQuery.isFetching()"
          [loadingText]="t('loading')"
          [notFoundText]="t('notFound')"
          [placeholder]="t('chooseProject')"
          [searchPlaceholder]="t('search')"
          [value]="project()"
          (scrollToEnd)="onScrollToEnd($event)"
          (search)="search.set($event)"
          (valueChange)="onChoose($event)"
        />
      </vx-form-field>

      @if (projectsQuery.isError()) {
        <div class="mt-4 flex flex-col items-start gap-3">
          <vx-api-error-box class="w-full" [query]="projectsQuery" />
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="projectsQuery.refetch()"
          >
            {{ t('retry') }}
          </button>
        </div>
      }
    </ng-container>
  `,
  providers: [provideProjectsWidgetsI18nScope()],
})
export class LastCreatedIssuesSettings implements WidgetSettings {
  readonly config = input<WidgetConfig>({});
  readonly configChange = output<WidgetConfig>();

  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);

  protected readonly search = signal('');
  /** Grows while scrolling, and starts again with each search. */
  private readonly limit = linkedSignal({
    source: this.search,
    computation: () => PAGE_SIZE,
  });

  protected readonly projectsQuery = injectQuery(() =>
    this.projectsRepository.projects({
      title: this.search().trim(),
      $top: this.limit(),
      $sort: ['title,asc'],
    })
  );

  private readonly currentQuery = injectQuery(() =>
    chosenProjectOptions(this.projectsApiService, projectSlugOf(this.config()))
  );
  private readonly chosen = signal<ProjectDto | null>(null);
  /** Empty if the current project is not available any more. */
  protected readonly project = computed(
    () =>
      this.chosen() ??
      (this.currentQuery.isSuccess() ? this.currentQuery.data() : null)
  );

  protected onScrollToEnd({ itemSize }: SelectScrollToEndEvent) {
    if (itemSize < (this.projectsQuery.data()?.meta.totalCount ?? 0)) {
      this.limit.set(itemSize + PAGE_SIZE);
    }
  }

  protected onChoose(project: ProjectDto | null) {
    if (project) {
      this.chosen.set(project);
      this.configChange.emit({
        projectSlug: project.slug,
      } satisfies LastCreatedIssuesConfig);
    }
  }
}
