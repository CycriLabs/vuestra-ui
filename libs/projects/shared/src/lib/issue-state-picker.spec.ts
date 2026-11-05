import { TestBed } from '@angular/core/testing';
import { WorkflowDto, WorkflowStateDto } from '@vuestra/projects/api';
import { IssueStatePicker } from './issue-state-picker';

const base = { creator: 'test', created: '', updated: '' };

const OPEN: WorkflowStateDto = {
  ...base,
  id: 'open',
  name: 'Open',
  category: 'TODO',
};
const IN_PROGRESS: WorkflowStateDto = {
  ...base,
  id: 'in-progress',
  name: 'In Progress',
  category: 'IN_PROGRESS',
};
const DONE: WorkflowStateDto = {
  ...base,
  id: 'done',
  name: 'Done',
  category: 'DONE',
};

const WORKFLOW: WorkflowDto = {
  ...base,
  id: 'wf',
  name: 'Default',
  standard: true,
  states: [OPEN, IN_PROGRESS, DONE],
  transitions: [
    { ...base, name: 'Start', fromStateId: 'open', toStateId: 'in-progress' },
    { ...base, name: 'Finish', fromStateId: 'in-progress', toStateId: 'done' },
    { ...base, name: 'Close', fromStateId: 'open', toStateId: 'done' },
  ],
};

describe('IssueStatePicker', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IssueStatePicker],
    });
  });

  function create(state?: WorkflowStateDto, workflow?: WorkflowDto) {
    const fixture = TestBed.createComponent(IssueStatePicker);
    fixture.componentRef.setInput('stateId', state?.id);
    fixture.componentRef.setInput('state', state);
    fixture.componentRef.setInput('workflow', workflow);
    return fixture.componentInstance;
  }

  it('should offer only transitions starting from the current state', () => {
    const component = create(OPEN, WORKFLOW);

    expect(
      component['transitionOptions']().map(option => option.toStateId)
    ).toEqual(['in-progress', 'done']);
  });

  it('should not open select mode without available transitions', () => {
    const component = create(DONE, WORKFLOW);

    component.onSelectMode();

    expect(component['selectMode']()).toBe(false);
  });

  it('should offer all states if the issue has no state yet', () => {
    const component = create(undefined, WORKFLOW);

    expect(
      component['transitionOptions']().map(option => option.toStateId)
    ).toEqual(['open', 'in-progress', 'done']);
  });

  it('should not open select mode without workflow', () => {
    const component = create(OPEN);

    component.onSelectMode();

    expect(component['selectMode']()).toBe(false);
  });

  it('should emit selected state and close select mode', () => {
    const component = create(OPEN, WORKFLOW);
    let selected: string | undefined;
    component.selected.subscribe(state => (selected = state));

    component.onSelectMode();
    expect(component['selectMode']()).toBe(true);

    component.onSelect('in-progress');

    expect(selected).toBe('in-progress');
    expect(component['selectMode']()).toBe(false);
  });
});
