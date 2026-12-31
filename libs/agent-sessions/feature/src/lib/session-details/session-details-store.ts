import { computed, inject, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { AccessDto, includesPermission } from '@vuestra/access/api';
import { ShareDialog, ShareDialogData } from '@vuestra/access/shared';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import {
  AGENT_SESSIONS_KEYS,
  AgentSessionsApiService,
  AgentSessionsRepository,
} from '@vuestra/agent-sessions/data-access';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, injectQuery } from '@vuestra/core/http';
import { translate } from '@vuestra/core/i18n';
import { injectParams } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { catchError, throwError } from 'rxjs';
import { PATH_PARAM_SESSION_ID } from '../model/route-params';

const LIST_URL = '/agent-sessions';

/** The opened session with its parent, and the actions on it. */
export class SessionDetailsStore {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly dialog = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly service = inject(AgentSessionsApiService);
  private readonly repository = inject(AgentSessionsRepository);

  private readonly sessionId = injectParams<string>(PATH_PARAM_SESSION_ID);

  readonly sessionQuery = injectQuery(() =>
    this.repository.session(this.sessionId() ?? '')
  );
  /** Whether the user may share, transfer and delete the session. */
  readonly canManage = computed(() =>
    includesPermission(this.sessionQuery.data()?.myPermission, 'MANAGE')
  );

  readonly parentQuery = injectQuery(() => {
    const session = this.sessionQuery.data();
    // a session can name itself as its parent
    const parentId =
      session?.parentId && session.parentId !== session.id
        ? session.parentId
        : '';
    return this.repository.session(parentId);
  });

  readonly deleteMutation = injectMutation(() =>
    this.repository.deleteSession()
  );

  /** Opens the dialog to change owner, visibility and entries. */
  share({ id, title }: AgentSessionDto) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.dialog
      .open<AccessDto, ShareDialogData>(ShareDialog, {
        injector: this.injector,
        data: {
          name: title,
          adapter: {
            queryKey: AGENT_SESSIONS_KEYS.access(id),
            read: () => this.service.readAccess(id),
            update: access => this.service.updateAccess(id, access),
            transferOwnership: owner =>
              this.service
                .transferOwnership(id, owner)
                .pipe(
                  catchError((error: ApiError) =>
                    throwError(() => toTransferError(error))
                  )
                ),
          },
        },
      })
      .closed.pipe(truthy())
      .subscribe(access => this.onShared(access));
  }

  /** Deletes the session after a confirmation and returns to the list. */
  delete(session: AgentSessionDto) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.confirmationService
      .open({
        title: 'agentSessions.delete.title',
        message: 'agentSessions.delete.message',
        params: { title: session.title },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(session, {
          onSuccess: async () => {
            await this.router.navigateByUrl(LIST_URL);
            this.repository.forget(session.id);
          },
        })
      );
  }

  private async onShared(access: AccessDto) {
    this.toastService.success({
      title: translate('agentSessions.share.successTitle'),
      message: translate('agentSessions.share.success'),
    });
    // without access any more, reloading the session would answer 404
    if (!access.myPermission) {
      await this.router.navigateByUrl(LIST_URL);
    }
    await this.repository.invalidate();
  }
}

/** Explains in the language of the user why the new owner is not possible. */
function toTransferError(error: ApiError): ApiError {
  return error.status === 409
    ? new ApiError(
        translate('agentSessions.share.ownerConflict'),
        error.status,
        [],
        error.code
      )
    : error;
}
