import { provideRouter } from '@angular/router';
import { provideToast } from '@eam-js/components/toast';
import { LoggingTestingModule } from '@eam-js/core/logging/testing';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { ProjectOverviewComponent } from './project-overview.component';

describe('ProjectOverviewComponent', () => {
  let spectator: Spectator<ProjectOverviewComponent>;
  const createComponent = createComponentFactory({
    component: ProjectOverviewComponent,
    imports: [TranslocoTestingModule.forRoot({}), LoggingTestingModule],
    mocks: [ProjectsApiService],
    providers: [provideRouter([]), provideToast()],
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
