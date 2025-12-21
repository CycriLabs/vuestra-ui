import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InteractiveDatepickerComponent } from './interactive-datepicker.component';

describe('InteractiveDatepickerComponent', () => {
  let component: InteractiveDatepickerComponent;
  let fixture: ComponentFixture<InteractiveDatepickerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InteractiveDatepickerComponent],
    });
    fixture = TestBed.createComponent(InteractiveDatepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
