import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient, REDIRECT_ON_404 } from '@vuestra/core/http';
import { expectRequest, provideHttpTesting } from '@vuestra/core/http/testing';
import {
  ISSUE_ACTIVITY_KEYS,
  PROJECT_ISSUES_KEYS,
  PROJECT_KANBAN_BOARDS_KEYS,
  PROJECTS_KEYS,
} from '@vuestra/projects/data-access';
import { issueStore } from './issue-store';

const API = 'https://api.cycrilabs.com/api/business';
const ISSUE_URL = `${API}/query/projects/eam/issues/EAM-1`;

describe('issueStore', () => {
  const businessId = signal('EAM-1');
  const toastError = vi.fn();

  function create(redirectOnNotFound?: boolean) {
    businessId.set('EAM-1');
    TestBed.configureTestingModule({
      providers: [
        provideHttpTesting(),
        { provide: ToastService, useValue: { error: toastError } },
        { provide: Dialog, useValue: { openDialogs: [] } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      issueStore({
        projectSlug: signal('eam'),
        businessId,
        redirectOnNotFound,
      })
    );
  }

  it.each([
    [undefined, false],
    [true, true],
  ])(
    'should redirect on an unknown issue with %s: %s',
    async (option, expected) => {
      const store = create(option);
      store.issueQuery.data();
      TestBed.tick();

      const { request } = await expectRequest(ISSUE_URL);
      expect(request.context.get(REDIRECT_ON_404)).toBe(expected);
    }
  );

  it('should reload the changed issue and its cards, also if another is open', async () => {
    const store = create();
    const invalidate = vi.spyOn(
      TestBed.inject(QueryClient),
      'invalidateQueries'
    );

    store.update({ assignee: 'p-1' });
    const request = await expectRequest({
      method: 'POST',
      url: `${API}/command/projects/eam/issues/EAM-1`,
    });
    businessId.set('EAM-2');
    request.flush(null);

    await vi.waitFor(() =>
      expect(
        invalidate.mock.calls.map(([filters]) => filters?.queryKey)
      ).toEqual([
        PROJECT_ISSUES_KEYS.issues('eam'),
        PROJECT_KANBAN_BOARDS_KEYS.boards('eam'),
        ISSUE_ACTIVITY_KEYS.revisions('eam', 'EAM-1'),
        PROJECTS_KEYS.projectTeam('eam'),
      ])
    );
  });

  it('should show why a change failed', async () => {
    const store = create();

    store.update({ title: '' });
    const request = await expectRequest({
      method: 'POST',
      url: `${API}/command/projects/eam/issues/EAM-1`,
    });
    request.flush({}, { status: 400, statusText: 'Bad Request' });

    await vi.waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'projects.notifications.issueUpdated.errorTitle',
        })
      )
    );
  });
});
