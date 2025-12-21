import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InteractiveDatepicker } from './interactive-datepicker';

describe('InteractiveDatepicker', () => {
  let component: InteractiveDatepicker;
  let fixture: ComponentFixture<InteractiveDatepicker>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InteractiveDatepicker],
    });
    fixture = TestBed.createComponent(InteractiveDatepicker);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
