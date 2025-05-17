import { TestBed } from '@angular/core/testing';
import { LabelComponent } from './label.component';

describe('LabelComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LabelComponent],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LabelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeDefined();
  });
});
