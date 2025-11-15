import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ErrorHandler,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { provideLoggerTesting } from '@eam-js/core/logging/testing';
import { CustomErrorHandler } from './custom-error-handler';
import { ErrorService } from './error.service';

@Component({
  selector: 'app-error-view',
  template: `<h1>Error Occurred</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorView {}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <input type="text" [(ngModel)]="inputValue" />
    <button type="button" (click)="onSubmit()">Submit</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  errorToThrow = new Error('Invalid number input');

  readonly inputValue = signal('');
  readonly result = signal<number | null>(null);

  onSubmit() {
    const numberValue = parseInt(this.inputValue());
    if (isNaN(numberValue)) {
      throw this.errorToThrow;
    }
    this.result.set(numberValue * 10);
  }
}

describe('CustomErrorHandler', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let errorService: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideLoggerTesting(),
        {
          provide: ErrorHandler,
          useClass: CustomErrorHandler,
        },
        provideRouter([
          {
            path: 'error',
            component: ErrorView,
          },
        ]),
      ],
      // Here we do not want to rethrow errors to have correct counter
      // otherwise, Angular testing module will rethrow them and fail the tests
      // with two errors: original and rethrown
      rethrowApplicationErrors: false,
    });

    errorService = TestBed.inject(ErrorService);
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Clear any errors from initialization
    errorService.clearAll();
  });

  it('should set correct value; number input', () => {
    const nameInput = fixture.nativeElement.querySelector('input');
    const button = fixture.nativeElement.querySelector('button');

    nameInput.value = '10';
    nameInput.dispatchEvent(new Event('input'));

    button.click();

    expect(component.result()).toBe(100);
    expect(errorService.errors().length).toBe(0);
  });

  it('should handle errors thrown in component', () => {
    const nameInput = fixture.nativeElement.querySelector('input');
    const button = fixture.nativeElement.querySelector('button');

    nameInput.value = 'no number';
    nameInput.dispatchEvent(new Event('input'));

    button.click();

    expect(component.result()).toBeNull();
    expect(errorService.errors().length).toBe(1);
  });

  it('should not capture HttpErrorResponse errors', () => {
    component.errorToThrow = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
    });

    const nameInput = fixture.nativeElement.querySelector('input');
    const button = fixture.nativeElement.querySelector('button');

    nameInput.value = 'no number';
    nameInput.dispatchEvent(new Event('input'));

    button.click();

    expect(component.result()).toBeNull();
    expect(errorService.errors().length).toBe(0);
  });

  it('should navigate to error page on Error', () => {
    const router = TestBed.inject(Router);
    vitest.spyOn(router, 'navigate');

    const nameInput = fixture.nativeElement.querySelector('input');
    const button = fixture.nativeElement.querySelector('button');

    nameInput.value = 'no number';
    nameInput.dispatchEvent(new Event('input'));

    button.click();

    expect(component.result()).toBeNull();
    expect(errorService.errors().length).toBe(1);
    expect(router.navigate).toHaveBeenCalledWith(['error']);
  });

  it('should limit error count', () => {
    const nameInput = fixture.nativeElement.querySelector('input');
    const button = fixture.nativeElement.querySelector('button');

    nameInput.value = 'no number';
    nameInput.dispatchEvent(new Event('input'));

    for (let i = 0; i < 15; i++) {
      button.click();
    }

    expect(component.result()).toBeNull();
    expect(errorService.errors().length).toBe(10);
  });
});
