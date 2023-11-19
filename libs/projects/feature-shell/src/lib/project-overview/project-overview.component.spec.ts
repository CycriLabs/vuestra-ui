import { RouterTestingModule } from '@angular/router/testing';
import { LoggingTestingModule } from '@eam-js/common/logging/testing';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ProjectOverviewComponent } from './project-overview.component';

describe('ProjectOverviewComponent', () => {
  let spectator: Spectator<ProjectOverviewComponent>;
  const createComponent = createComponentFactory({
    component: ProjectOverviewComponent,
    imports: [
      RouterTestingModule,
      TranslocoTestingModule.forRoot({}),
      LoggingTestingModule,
    ],
    mocks: [ProjectsApiService],
  });

  beforeEach(() => {
    spectator = createComponent({
      detectChanges: false,
    });
  });

  it('should create', () => {
    const service = spectator.inject<ProjectsApiService>(ProjectsApiService);
    service.read.mockReturnValue(
      of({
        data: [],
        meta: {
          count: 0,
          filterCount: 0,
          totalCount: 0,
        },
      })
    );
    spectator.detectChanges();

    expect(spectator.component).toBeTruthy();
  });
});
