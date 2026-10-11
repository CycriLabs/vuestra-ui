import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { provideCore } from '@eam-js/core/common';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { provideLoggerTesting } from '@eam-js/core/logging/testing';
import { ErrorView } from './error-view';

@Component({
  selector: 'test-host-component',
  imports: [ErrorView],
  template: `<eamx-error-view />

    <button id="throw-error" (click)="addError()">Add Error</button> `,
})
class TestHostComponent {
  counter = 0;

  addError() {
    this.counter += 1;
    throw new Error(`Test Error ${this.counter}`);
  }
}

describe('ErrorView', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({})],
      providers: [
        provideLoggerTesting(),
        provideCore(),
        provideRouter([]),
        provideL10n(),
      ],
      // Here we do not want to rethrow errors to have correct counter
      // otherwise, Angular testing module will rethrow them and fail the tests
      // with two errors: original and rethrown
      rethrowApplicationErrors: false,
    });

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockImplementation(() =>
      Promise.resolve(true)
    );

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  it('should be empty initially', () => {
    const noErrorsText = fixture.debugElement.query(
      By.css('[data-testid="errors-empty"]')
    );
    const previousButton = fixture.debugElement.query(
      By.css('[data-testid="previous-error-button"]')
    );
    const nextButton = fixture.debugElement.query(
      By.css('[data-testid="next-error-button"]')
    );

    expect(previousButton).toBeNull();
    expect(nextButton).toBeNull();

    expect(noErrorsText).not.toBeNull();
    expect(noErrorsText.nativeElement.textContent).toContain(
      'There were no errors recently.'
    );
  });

  it('should show errors', () => {
    const throwErrorButton = fixture.debugElement.query(By.css('#throw-error'));
    throwErrorButton.nativeElement.click();
    fixture.detectChanges();

    const noErrorsText = fixture.debugElement.query(
      By.css('[data-testid="errors-empty"]')
    );
    const previousButton = fixture.debugElement.query(
      By.css('[data-testid="previous-error-button"]')
    );
    const nextButton = fixture.debugElement.query(
      By.css('[data-testid="next-error-button"]')
    );
    const errorCountDisplay = fixture.debugElement.query(
      By.css('[data-testid="error-count-display"]')
    );
    const errorMessage = fixture.debugElement.query(
      By.css('[data-testid="error-details"] > p')
    );
    const errorStack = fixture.debugElement.query(
      By.css('[data-testid="error-details"] > pre')
    );

    expect(noErrorsText).toBeNull();
    expect(previousButton).not.toBeNull();
    expect(previousButton.nativeElement.disabled).toBe(true);
    expect(nextButton).not.toBeNull();
    expect(nextButton.nativeElement.disabled).toBe(true);
    expect(errorCountDisplay.nativeElement.textContent).toContain(
      'Showing 1 of 1'
    );
    expect(errorMessage.nativeElement.textContent).toContain('Test Error 1');
    expect(errorStack.nativeElement.textContent).toContain(
      'Error: Test Error 1'
    );
  });

  it('should navigate between errors', () => {
    const throwErrorButton = fixture.debugElement.query(By.css('#throw-error'));
    throwErrorButton.nativeElement.click();
    throwErrorButton.nativeElement.click();
    fixture.detectChanges();

    const previousButton = fixture.debugElement.query(
      By.css('[data-testid="previous-error-button"]')
    );
    const nextButton = fixture.debugElement.query(
      By.css('[data-testid="next-error-button"]')
    );
    const errorCountDisplay = fixture.debugElement.query(
      By.css('[data-testid="error-count-display"]')
    );

    expect(previousButton.nativeElement.disabled).toBe(true);
    expect(nextButton.nativeElement.disabled).toBe(false);
    expect(errorCountDisplay.nativeElement.textContent).toContain(
      'Showing 1 of 2'
    );

    const errorMessage = fixture.debugElement.query(
      By.css('[data-testid="error-details"] > p')
    );
    expect(errorMessage.nativeElement.textContent).toContain('Test Error 2');

    const nextButtonBase = fixture.debugElement.query(
      By.css('[data-testid="next-error-button"]')
    );
    nextButtonBase.nativeElement.click();
    fixture.detectChanges();

    expect(errorCountDisplay.nativeElement.textContent).toContain(
      'Showing 2 of 2'
    );
    expect(previousButton.nativeElement.disabled).toBe(false);
    expect(nextButton.nativeElement.disabled).toBe(true);
    expect(errorMessage.nativeElement.textContent).toContain('Test Error 1');
  });

  it('should clear errors; on clear button click', () => {
    const throwErrorButton = fixture.debugElement.query(By.css('#throw-error'));
    throwErrorButton.nativeElement.click();
    fixture.detectChanges();

    const noErrorsText = fixture.debugElement.query(
      By.css('[data-testid="errors-empty"]')
    );
    expect(noErrorsText).toBeNull();

    const clearButton = fixture.debugElement.query(
      By.css('[data-testid="error-details"] > button')
    );
    clearButton.nativeElement.click();
    fixture.detectChanges();

    const noErrorsTextUpdated = fixture.debugElement.query(
      By.css('[data-testid="errors-empty"]')
    );
    expect(noErrorsTextUpdated).not.toBeNull();
    expect(noErrorsTextUpdated.nativeElement.textContent).toContain(
      'There were no errors recently.'
    );
  });
});
