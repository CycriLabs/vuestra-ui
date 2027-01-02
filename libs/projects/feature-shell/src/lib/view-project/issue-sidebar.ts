import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  Renderer2,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SidePanel } from '@vuestra/components/side-panel';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WorkflowStateLabel } from '@vuestra/projects/ui';
import { Observable, of, tap } from 'rxjs';
import { issueStore } from '../view-issue/issue-store';
import { IssueDescription } from '../view-issue/ui/issue-description';
import { IssueDetailsPanel } from '../view-issue/ui/issue-details-panel';
import { ViewProjectStore } from './view-project-store';

/**
 * An issue beside its board: key, title and state, the description and the
 * details, which can be changed as on the page of the issue. Takes the focus
 * when it shows an issue, and Escape closes it unless something in it, or a
 * dialog, handles the key. The parent has to be a flex row.
 */
@Component({
  selector: 'issue-sidebar',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    NotificationBox,
    SidePanel,
    SkeletonComponent,
    WorkflowStateLabel,
    IssueDescription,
    IssueDetailsPanel,
  ],
  template: `
    <vx-side-panel docked opened position="right" [width]="480">
      <section
        *transloco="let t; prefix: 'projects.issueSidebar'"
        #panel
        class="flex flex-col gap-4 pb-1 pl-4 outline-none"
        tabindex="-1"
        [attr.aria-busy]="store.loading()"
        [attr.aria-label]="t('label', { key: businessId() })"
      >
        <header
          class="bg-background sticky top-0 z-20 flex items-start gap-2 pb-2"
        >
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-x-3 text-sm">
              <span class="text-muted-foreground font-mono">
                {{ businessId() }}
              </span>
              @if (issue(); as issue) {
                <workflow-state-label [state]="issue.workflowState" />
              }
            </div>
            @if (issue(); as issue) {
              <h2 class="text-lg font-semibold break-words">
                {{ issue.title }}
              </h2>
            }
          </div>
          @if (issue()) {
            <a
              class="text-foreground"
              size="icon"
              variant="none"
              vx-button
              [attr.aria-label]="t('openPage')"
              [routerLink]="pageLink()"
              [title]="t('openPage')"
            >
              <vx-icon size="s">open_in_full</vx-icon>
            </a>
          }
          <button
            size="icon"
            type="button"
            variant="none"
            vx-button
            [attr.aria-label]="t('close')"
            [title]="t('close')"
            (click)="closed.emit()"
          >
            <vx-icon size="s">close</vx-icon>
          </button>
        </header>

        @if (notFound()) {
          <vx-notification-box type="info">
            {{ t('notFound', { key: businessId() }) }}
          </vx-notification-box>
        } @else if (issueQuery.isError()) {
          <vx-api-error-box [query]="issueQuery" />
          <button
            class="self-start"
            type="button"
            variant="outline"
            vx-button
            [disabled]="issueQuery.isFetching()"
            (click)="issueQuery.refetch()"
          >
            <vx-icon size="s">refresh</vx-icon> {{ t('retry') }}
          </button>
        } @else if (store.loading()) {
          <vx-skeleton height="150px" />
          <vx-skeleton height="400px" />
        } @else {
          <!-- new elements for another issue, so nothing stays in edit mode -->
          @for (issue of shownIssues(); track issue.id) {
            <issue-description
              [issue]="issue"
              [readonly]="!store.canEdit()"
              (updateDescription)="store.update({ description: $event })"
            />
            <issue-details-panel
              [issue]="issue"
              [loggedMinutes]="store.loggedMinutes()"
              [readonly]="!store.canEdit()"
              [sprintName]="store.sprintQuery.data()?.name"
              [workflow]="store.workflowQuery.data()"
              (addTimeLog)="store.openTimeLogDialog()"
              (update)="store.update($event)"
              (updateAssignee)="store.update({ assignee: $event })"
            />
          }
        }
      </section>
    </vx-side-panel>
  `,
  host: {
    class: 'contents',
    // after the document, where the open pickers and the editor listen
    '(window:keydown.escape)': 'onEscape($event)',
  },
})
export class IssueSidebar {
  readonly projectSlug = input.required<string>();
  /** Key of the issue, e.g. `EAM-12`. */
  readonly businessId = input.required<string>();

  readonly closed = output<void>();

  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly description = viewChild(IssueDescription);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly store = issueStore({
    projectSlug: this.projectSlug,
    businessId: this.businessId,
  });
  protected readonly issueQuery = this.store.issueQuery;

  /** Also true for an issue the user may not read, which the API hides. */
  protected readonly notFound = computed(
    () => this.issueQuery.error()?.status === 404
  );
  protected readonly issue = computed(() =>
    this.issueQuery.isError() ? undefined : this.issueQuery.data()
  );
  protected readonly shownIssues = computed(() => {
    const issue = this.issue();
    return issue ? [issue] : [];
  });
  protected readonly pageLink = computed(() => [
    '/projects',
    this.projectSlug(),
    'issues',
    this.businessId(),
  ]);

  constructor() {
    const { issueSidebarOpen } = inject(ViewProjectStore);
    const destroyRef = inject(DestroyRef);
    issueSidebarOpen.set(true);
    destroyRef.onDestroy(() => issueSidebarOpen.set(false));

    afterRenderEffect(() => {
      this.businessId();
      this.panel()?.nativeElement.focus({ preventScroll: true });
    });

    // The trigger of a closed menu stops Escape as well, e.g. after a priority
    // was picked. It gets caught on its way down and sent to all others.
    destroyRef.onDestroy(
      inject(Renderer2).listen(
        'window',
        'keydown',
        (event: KeyboardEvent) => {
          if (event.key === 'Escape' && isClosedMenuTrigger(event.target)) {
            document.body.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
            );
          }
        },
        { capture: true }
      )
    );
  }

  /**
   * Asks to discard a changed text before the issue is left; emits true to
   * leave. Otherwise, the focus returns to the text.
   */
  confirmLeave(): Observable<boolean> {
    const description = this.description();
    if (!description?.hasUnsavedText()) {
      return of(true);
    }
    return this.confirmationService
      .open({
        title: 'projects.issueSidebar.discard.title',
        message: 'projects.issueSidebar.discard.message',
        params: { key: this.businessId() },
        confirmLabel: 'projects.issueSidebar.discard.confirm',
        cancelLabel: 'projects.issueSidebar.discard.cancel',
        dismissible: true,
      })
      .pipe(
        tap(discard => {
          if (!discard) {
            description.focusEditor();
          }
        })
      );
  }

  protected onEscape(event: Event) {
    if (event.defaultPrevented || this.dialogService.openDialogs.length > 0) {
      return;
    }
    event.preventDefault();
    this.closed.emit();
  }
}

function isClosedMenuTrigger(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.matches('[aria-haspopup="true"]:not([aria-expanded="true"])')
  );
}
