import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ErrorContainerComponent } from './error-container.component';

describe('ErrorContainerComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ErrorContainerComponent],
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ErrorContainerComponent);
    const component = fixture.componentInstance;
    expect(component).toBeDefined();
  });
});
