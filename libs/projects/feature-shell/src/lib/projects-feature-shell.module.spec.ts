import { TestBed, waitForAsync } from '@angular/core/testing';
import { ProjectsFeatureShellModule } from './projects-feature-shell.module';

describe('ProjectsFeatureShellModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [ProjectsFeatureShellModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(ProjectsFeatureShellModule).toBeDefined();
  });
});
