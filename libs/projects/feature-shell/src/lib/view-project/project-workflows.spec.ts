import { HttpTestingController } from '@angular/common/http/testing';
import { Component, inject, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Select } from '@vuestra/components/select';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { ProjectDto, WorkflowDto } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { By } from '@angular/platform-browser';
import en from '../../i18n/en.json';
import { CreateProjectWorkflow } from './create-project-workflow';
import { ProjectWorkflow } from './project-workflow';
import { ProjectWorkflows } from './project-workflows';
import { ViewProjectStore } from './view-project-store';

const API = 'https://api.cycrilabs.com/api/business';
const PROJECT_URL = `${API}/query/projects/website`;
const WORKFLOWS_URL = `${API}/query/projects/workflows`;
const UPDATE_URL = `${API}/command/projects/website`;

const base = {
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const workflow = (id: string, attachable: boolean): WorkflowDto => ({
  ...base,
  id,
  name: id,
  standard: false,
  attachable,
  states: [{ ...base, id: 'done', name: 'Done', category: 'DONE' }],
  transitions: [],
});

const STANDARD = workflow('standard', true);
const OWN = workflow('own', true);
const SHARED = workflow('shared', false);
const READABLE = workflow('readable', false);

const collection = (data: WorkflowDto[]) => ({
  data,
  meta: {
    count: data.length,
    filterCount: data.length,
    totalCount: data.length,
  },
});

/** The diagrams measure their nodes, which jsdom can't do. */
@Component({ selector: 'project-workflow', template: '' })
class ProjectWorkflowStub {
  readonly workflow = input<WorkflowDto>();
}
@Component({
  selector: 'create-project-workflow',
  template: '<ng-content />',
})
class CreateProjectWorkflowStub {
  readonly saveLabel = input<string>();
  readonly pending = input<boolean>();
}

/** The queries and mutations of the store that the tab uses. */
class StoreStub {
  private readonly repository = inject(ProjectsRepository);
  readonly canEdit = signal(true);
  readonly projectQuery = injectQuery(() => this.repository.project('website'));
  readonly workflowsQuery = injectQuery(() => this.repository.workflows());
  readonly createWorkflowMutation = injectMutation(() =>
    this.repository.createWorkflow()
  );
  readonly updateProjectMutation = injectMutation(() =>
    this.repository.updateProject()
  );
  attachWorkflow(project: ProjectDto, workflowId: string) {
    this.updateProjectMutation.mutate({
      projectSlug: project.slug,
      payload: { workflowId },
    });
  }
}

describe('ProjectWorkflows', () => {
  let fixture: ComponentFixture<ProjectWorkflows>;
  let httpController: HttpTestingController;

  const select = () =>
    fixture.debugElement.query(By.directive(Select))
      .componentInstance as Select<string>;
  const offered = () =>
    select()
      .items()
      .map(item => (item as WorkflowDto).id);
  const button = (label: string) =>
    Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('button')
    ).find(b => b.textContent?.trim() === label);

  async function flush(url: string, body: object) {
    (await expectRequest({ method: 'GET', url })).flush(body);
  }
  const project = (workflowId?: string) => ({
    slug: 'website',
    title: 'Website',
    workflowId,
  });

  async function load(workflows: WorkflowDto[], attached?: WorkflowDto) {
    fixture = TestBed.createComponent(ProjectWorkflows);
    fixture.detectChanges();
    await flush(PROJECT_URL, project(attached?.id));
    await flush(WORKFLOWS_URL, collection(workflows));
    if (attached) {
      await flush(`${WORKFLOWS_URL}/${attached.id}`, attached);
    }
    await settleFixture(fixture);
  }

  beforeEach(async () => {
    TestBed.overrideComponent(ProjectWorkflows, {
      remove: { imports: [ProjectWorkflow, CreateProjectWorkflow] },
      add: { imports: [ProjectWorkflowStub, CreateProjectWorkflowStub] },
    });
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, 'projects/en': en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        { provide: I18N_SCOPE, useValue: 'projects', multi: true },
        { provide: ViewProjectStore, useClass: StoreStub },
      ],
    }).compileComponents();
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should offer the workflows that can be attached', async () => {
    await load([READABLE, OWN, STANDARD], OWN);

    expect(offered()).toEqual(['own', 'standard']);
    expect(select().value()).toBe('own');
  });

  it('should offer the attached workflow also if it cannot be attached', async () => {
    await load([READABLE, SHARED, STANDARD], SHARED);

    expect(offered()).toEqual(['shared', 'standard']);
    expect(select().value()).toBe('shared');
  });

  it('should offer the attached workflow also if the list does not contain it', async () => {
    await load([STANDARD], SHARED);

    expect(offered()).toEqual(['shared', 'standard']);
  });

  it('should only offer to select a workflow if one can be attached', async () => {
    await load([READABLE]);
    expect(button('Select existing')).toBeUndefined();
  });

  it('should offer to select a workflow for a project without one', async () => {
    await load([READABLE, STANDARD]);
    button('Select existing')?.click();
    await settleFixture(fixture);

    expect(offered()).toEqual(['standard']);
  });

  it('should reload the selection after attaching', async () => {
    await load([OWN, STANDARD], OWN);
    select().value.set('standard');
    fixture.detectChanges();
    await flush(`${WORKFLOWS_URL}/standard`, STANDARD);
    await settleFixture(fixture);

    button('Attach')?.click();
    const update = await expectRequest({ method: 'POST', url: UPDATE_URL });
    expect(update.request.body.data).toEqual({ workflowId: 'standard' });
    update.flush({ data: {}, metadata: {} });
    await flush(PROJECT_URL, project('standard'));
    await flush(WORKFLOWS_URL, collection([STANDARD]));
    await flush(`${WORKFLOWS_URL}/standard`, STANDARD);
    await settleFixture(fixture);

    expect(offered()).toEqual(['standard']);
    expect(select().value()).toBe('standard');
    expect(button('Attach')).toBeUndefined();
  });
});
