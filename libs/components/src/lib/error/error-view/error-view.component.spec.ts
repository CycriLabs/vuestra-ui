import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoggingTestingModule } from '@eam-js/core/logging/testing';
import { ErrorViewComponent } from './error-view.component';

describe('ErrorViewComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoggingTestingModule, ErrorViewComponent],
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ErrorViewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeDefined();
  });
});
