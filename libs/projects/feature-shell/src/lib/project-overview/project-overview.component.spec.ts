import { RouterTestingModule } from '@angular/router/testing';
import { LoggingTestingModule } from '@eam-js/common/logging/testing';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { ProjectOverviewComponent } from './project-overview.component';
import { ProjectOverviewModule } from './project-overview.module';

describe('ProjectOverviewComponent', () => {
  let spectator: Spectator<ProjectOverviewComponent>;
  const createComponent = createComponentFactory({
    component: ProjectOverviewComponent,
    imports: [RouterTestingModule, LoggingTestingModule, ProjectOverviewModule],
    mocks: [ProjectsApiService],
    declareComponent: false,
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
        count: 0,
        data: [],
        page: 0,
        pageCount: 0,
        total: 0,
      })
    );
    spectator.detectChanges();

    expect(spectator.component).toBeTruthy();
  });
});
