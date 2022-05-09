import { RouterTestingModule } from '@angular/router/testing';
import { LoggingTestingModule } from '@eam-js/common/logging/testing';
import { CoreFacade } from '@eam-js/core';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import {
  createComponentFactory,
  mockProvider,
  Spectator,
} from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { ViewProjectComponent } from './view-project.component';
import { ViewProjectModule } from './view-project.module';

describe('ViewProjectComponent', () => {
  let spectator: Spectator<ViewProjectComponent>;
  const createComponent = createComponentFactory({
    component: ViewProjectComponent,
    imports: [RouterTestingModule, LoggingTestingModule, ViewProjectModule],
    mocks: [ProjectsApiService],
    providers: [
      mockProvider(CoreFacade, {
        selectRouteParam: () => of(1000),
      }),
    ],
    declareComponent: false,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeTruthy();
  });
});
