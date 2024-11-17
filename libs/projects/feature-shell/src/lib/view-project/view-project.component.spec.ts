import { provideRouter } from '@angular/router';
import { provideToast } from '@eam-js/components/toast';
import { CoreFacade } from '@eam-js/core';
import { LoggingTestingModule } from '@eam-js/core/logging/testing';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import {
  createComponentFactory,
  mockProvider,
  Spectator,
} from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { ViewProjectComponent } from './view-project.component';

describe('ViewProjectComponent', () => {
  let spectator: Spectator<ViewProjectComponent>;
  const createComponent = createComponentFactory({
    component: ViewProjectComponent,
    imports: [LoggingTestingModule],
    mocks: [ProjectsApiService],
    providers: [
      provideRouter([]),
      provideToast(),
      mockProvider(CoreFacade, {
        selectRouteParam: () => of(1000),
      }),
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeTruthy();
  });
});
