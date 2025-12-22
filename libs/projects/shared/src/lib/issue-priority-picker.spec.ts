import { TestBed } from '@angular/core/testing';
import { IssuePriorityPicker } from './issue-priority-picker';

describe('IssuePriorityPicker', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IssuePriorityPicker],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(IssuePriorityPicker);
    fixture.componentRef.setInput('priority', 'NORMAL');
    const component = fixture.componentInstance;
    expect(component).toBeDefined();
  });

  it('should emit selected event when priority is chosen', () => {
    const fixture = TestBed.createComponent(IssuePriorityPicker);
    fixture.componentRef.setInput('priority', 'NORMAL');
    const component = fixture.componentInstance;

    let selectedPriority: string | undefined;
    component.selected.subscribe(priority => {
      selectedPriority = priority;
    });

    component.onSelect('HIGH');

    expect(selectedPriority).toBe('HIGH');
  });

  it('should toggle select mode when clicking to select', () => {
    const fixture = TestBed.createComponent(IssuePriorityPicker);
    fixture.componentRef.setInput('priority', 'NORMAL');
    const component = fixture.componentInstance;

    expect(component['selectMode']()).toBe(false);

    component.onSelectMode();

    expect(component['selectMode']()).toBe(true);
  });

  it('should close select mode after selection', () => {
    const fixture = TestBed.createComponent(IssuePriorityPicker);
    fixture.componentRef.setInput('priority', 'NORMAL');
    const component = fixture.componentInstance;

    component.onSelectMode();
    expect(component['selectMode']()).toBe(true);

    component.onSelect('HIGH');
    expect(component['selectMode']()).toBe(false);
  });
});
