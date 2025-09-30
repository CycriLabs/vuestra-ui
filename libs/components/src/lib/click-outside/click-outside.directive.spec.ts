import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ClickOutsideDirective } from './click-outside.directive';

describe('ClickOutside', () => {
  let component: ExampleComponent;
  let fixture: ComponentFixture<ExampleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ExampleComponent],
    });

    fixture = TestBed.createComponent(ExampleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should clickOutside be emitted when user click outside `content` element', () => {
    const clickedOutsideSpy = vi.spyOn(component, 'clickedOutside');
    const button = fixture.debugElement.query(
      By.css('button[id="exampleButton"]')
    );

    button.nativeElement.click();

    expect(clickedOutsideSpy).toHaveBeenCalledTimes(1);
  });

  it('should not clickOutside be emitted when user click inside `content` element', () => {
    const clickedOutsideSpy = vi.spyOn(component, 'clickedOutside');
    const content = fixture.debugElement.query(By.css('div[id="content"]'));

    content.nativeElement.click();

    expect(clickedOutsideSpy).not.toHaveBeenCalled();
  });

  it('should not clickOutside be emitted when user click inside `content` element', () => {
    const clickedOutsideSpy = vi.spyOn(component, 'clickedOutside');
    const button = fixture.debugElement.query(
      By.css('button[id="ignoreThisButton"]')
    );

    button.nativeElement.click();

    expect(clickedOutsideSpy).not.toHaveBeenCalled();
  });
});

@Component({
  imports: [ClickOutsideDirective],
  template: `
    <div class="container">
      <button id="exampleButton" type="button">Click me</button>
      <button id="ignoreThisButton" type="button">Click me</button>
      <div
        id="content"
        [clickOutsideIgnore]="clickOutsideIgnore"
        (clickOutside)="clickedOutside()"
      >
        Content
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ExampleComponent {
  clickOutsideIgnore = ['ignoreThisButton'];

  clickedOutside(): void {
    // empty on purpose
  }
}
