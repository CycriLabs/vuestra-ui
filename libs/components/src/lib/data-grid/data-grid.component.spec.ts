import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';

describe('DataGridComponent', () => {
  let component: DataGridComponent<unknown>;
  let fixture: ComponentFixture<DataGridComponent<unknown>>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DataGridComponent],
    });

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
