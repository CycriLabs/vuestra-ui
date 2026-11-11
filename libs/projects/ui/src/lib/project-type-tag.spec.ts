import { TestBed } from '@angular/core/testing';
import { ProjectTypeTag } from './project-type-tag';
import { provideUiTesting, text } from './testing';

describe('ProjectTypeTag', () => {
  it('shows the type as primary outline tag', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(ProjectTypeTag);
    fixture.componentRef.setInput('type', 'MARKETING');
    await fixture.whenStable();
    const tag = (fixture.nativeElement as HTMLElement).querySelector('vx-tag');

    expect(text(tag)).toBe('Marketing');
    expect(tag?.className).toContain('tag-primary');
    // as high as the status and Scrum tags next to it
    expect(tag?.classList).toContain('border');
  });
});
