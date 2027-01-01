import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ShareDialogData } from '@vuestra/access/shared';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { AgentSessionsApiService } from '@vuestra/agent-sessions/data-access';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';
import { ToastService } from '@vuestra/components/toast';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { firstValueFrom, of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { listOf, SESSION } from '../testing';
import { SessionDetails } from './session-details';
import { downloadName } from './session-files';

@Component({ template: 'the list' })
class ListStub {}

describe('SessionDetails', () => {
  let harness: RouterTestingHarness;
  const service = {
    read: vi.fn(),
    readOne: vi.fn(),
    readFiles: vi.fn(),
    downloadFile: vi.fn(),
    delete: vi.fn(),
    transferOwnership: vi.fn(),
  };
  const confirm = vi.fn();
  const openDialog = vi.fn();
  const toast = { success: vi.fn(), error: vi.fn() };

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const settle = () => settleFixture(harness.fixture);
  const button = (label: string) =>
    [...page().querySelectorAll('button')].find(element =>
      element.textContent?.includes(label)
    );

  async function open(session: Partial<AgentSessionDto> = {}) {
    service.readOne.mockImplementation((id: string) =>
      of(
        id === 'parent'
          ? { ...SESSION, id, title: 'Plan the shop' }
          : { ...SESSION, ...session }
      )
    );
    await harness.navigateByUrl('/agent-sessions/s1');
    harness.fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    service.read.mockReturnValue(of(listOf([])));
    service.readFiles.mockReturnValue(of(listOf([])));
    service.delete.mockReturnValue(of(undefined));
    confirm.mockReturnValue(of(true));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { agentSessions: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        // the i18n scopes of shared components read the languages
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideRouter([
          {
            path: 'agent-sessions',
            component: FeatureShellContainer,
            children: [
              { path: ':sessionId', component: SessionDetails },
              { path: '', component: ListStub },
            ],
          },
        ]),
        { provide: AgentSessionsApiService, useValue: service },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
        { provide: ToastService, useValue: toast },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('should show a session with the required fields only', async () => {
    await open();

    const text = page().textContent;
    expect(text).toContain('Add a login page');
    expect(text).toContain('has not written a handoff summary');
    expect(text).toContain('This session has no files');
    expect(text).toContain('no child sessions you can open');
    expect(text).not.toContain('Started by');
    expect(page().querySelector('vx-api-error-box')).toBeNull();
  });

  it('should show the handoff summary without loading its images', async () => {
    await open({
      handoffSummary:
        '# Goal\n![Plan](https://tracker.example/a.png)<img src=x onerror=alert(1)>',
    });

    const summary = page().querySelector('untrusted-markdown');
    expect(summary?.querySelector('h1')?.textContent).toBe('Goal');
    expect(summary?.querySelector('img')).toBeNull();
    expect(
      summary?.querySelector('a[href="https://tracker.example/a.png"]')
        ?.textContent
    ).toBe('Image: Plan');
  });

  it('should show known token numbers, also 0', async () => {
    await open({ tokenUsage: { input: 12345, output: 0 } });

    const text = page().querySelector('session-metadata')?.textContent;
    expect(text).toContain('12,345');
    expect(text).toMatch(/Output tokens\s*0/);
    expect(text).not.toContain('Cache read');
  });

  it('should link the parent and the child sessions', async () => {
    service.read.mockReturnValue(
      of(listOf([{ ...SESSION, id: 'child', title: 'Write tests' }]))
    );
    await open({ parentId: 'parent' });

    expect(service.read).toHaveBeenCalledWith(
      expect.objectContaining({ parentId: 's1' })
    );
    expect(
      page().querySelector('a[href="/agent-sessions/parent"]')?.textContent
    ).toContain('Plan the shop');
    expect(
      page().querySelector('a[href="/agent-sessions/child"]')?.textContent
    ).toContain('Write tests');
  });

  it('should not list a session as its own parent and child', async () => {
    service.read.mockReturnValue(of(listOf([SESSION])));
    await open({ parentId: 's1' });

    expect(page().querySelector('a[href="/agent-sessions/s1"]')).toBeNull();
    expect(page().textContent).toContain('no child sessions you can open');
  });

  it.each(['READ', 'WRITE'] as const)(
    'should not offer to share or delete with %s',
    async myPermission => {
      await open({ myPermission });

      expect(button('Share')).toBeUndefined();
      expect(button('Delete')).toBeUndefined();
    }
  );

  it('should delete a session after the confirmation', async () => {
    await open({ myPermission: 'MANAGE' });
    service.readOne.mockClear();
    button('Delete')?.click();
    await settle();

    expect(confirm).toHaveBeenCalled();
    expect(service.delete).toHaveBeenCalledWith('s1');
    expect(TestBed.inject(Router).url).toBe('/agent-sessions');
    // reloading the deleted session would answer 404
    expect(service.readOne).not.toHaveBeenCalled();
  });

  it('should keep the session without confirmation', async () => {
    confirm.mockReturnValue(of(false));
    await open({ myPermission: 'MANAGE' });
    button('Delete')?.click();
    await settle();

    expect(service.delete).not.toHaveBeenCalled();
  });

  it('should explain why a new owner is not possible', async () => {
    openDialog.mockReturnValue({ closed: of(undefined) });
    service.transferOwnership.mockReturnValue(
      throwError(() => new ApiError('Conflict', 409))
    );
    await open({ myPermission: 'MANAGE' });
    button('Share')?.click();

    const { adapter } = openDialog.mock.calls[0][1].data as ShareDialogData;
    await expect(
      firstValueFrom(
        adapter.transferOwnership({ ownerType: 'PERSON', ownerId: 'p2' })
      )
    ).rejects.toMatchObject({
      status: 409,
      message: expect.stringContaining('same external ID'),
    });
  });

  it('should return to the list when the user loses access', async () => {
    openDialog.mockReturnValue({
      closed: of({ visibility: 'PRIVATE', entries: [] }),
    });
    await open({ myPermission: 'MANAGE' });
    button('Share')?.click();
    await settle();

    expect(TestBed.inject(Router).url).toBe('/agent-sessions');
  });

  it('should show an error state for an unknown session', async () => {
    service.readOne.mockReturnValue(
      throwError(() => new ApiError('Not found', 404))
    );
    await harness.navigateByUrl('/agent-sessions/s1');
    harness.fixture.detectChanges();
    await settle();

    expect(page().textContent).toContain('Session not found');
  });

  it('should link the transcripts, but no other files', async () => {
    const names = ['run-1.jsonl', 'run-1/subagents/a.jsonl.gz', 'notes.txt'];
    service.readFiles.mockReturnValue(
      of(listOf(names.map(name => ({ id: name, name, size: 1 }))))
    );
    await open();

    const links = [...page().querySelectorAll('session-files a')];
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/agent-sessions/s1/transcript?file=run-1.jsonl',
      '/agent-sessions/s1/transcript?file=run-1%2Fsubagents%2Fa.jsonl.gz',
    ]);
    expect(
      page().querySelector('a[href="/agent-sessions/s1/transcript"]')
    ).not.toBeNull();
  });

  it('should download a file under the last part of its name', async () => {
    const file = {
      id: 'f1',
      name: 'run-1/subagents/agent-1.jsonl.gz',
      mimeType: 'application/gzip',
      size: 2048,
      sha256: '',
    };
    service.readFiles.mockReturnValue(of(listOf([file])));
    service.downloadFile.mockReturnValue(
      throwError(() => new ApiError('Gone', 404))
    );
    await open();
    expect(page().textContent).toContain('2 KB');

    page()
      .querySelector<HTMLButtonElement>(`[aria-label="Download ${file.name}"]`)
      ?.click();
    await settle();

    expect(service.downloadFile).toHaveBeenCalledWith('s1', 'f1');
    expect(downloadName(file.name)).toBe('agent-1.jsonl.gz');
    // the files may have been replaced
    expect(service.readFiles).toHaveBeenCalledTimes(2);
  });
});
