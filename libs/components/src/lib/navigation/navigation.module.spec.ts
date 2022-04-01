import { TestBed, waitForAsync } from '@angular/core/testing';
import { NavigationModule } from './navigation.module';

describe('NavigationModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [NavigationModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(NavigationModule).toBeDefined();
  });
});
