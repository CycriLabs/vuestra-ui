import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { WorkflowStateCategory } from '@vuestra/projects/api';
import { WorkflowStateCategoryTag } from './workflow-state-category-tag';

@Component({
  selector: 'test-host',
  imports: [WorkflowStateCategoryTag],
  template: ` <workflow-state-category-tag [category]="category()" /> `,
})
class TestHost {
  readonly category = signal<WorkflowStateCategory>('TODO');
}

describe('WorkflowStateCategoryTag', () => {
  let fixture: ComponentFixture<TestHost>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TestHost,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              workflowStateCategory: {
                todo: 'To do',
                inProgress: 'In progress',
                done: 'Done',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it.each([
    ['TODO', 'To do', 'bg-muted'],
    ['IN_PROGRESS', 'In progress', 'bg-(--tag-info-background)'],
    ['DONE', 'Done', 'bg-(--tag-success-background)'],
  ] as const)('shows %s as "%s"', async (category, label, variantClass) => {
    fixture.componentInstance.category.set(category);
    await fixture.whenStable();

    const tag = element.querySelector('vx-tag');
    expect(tag?.textContent?.trim()).toBe(label);
    expect(tag?.className).toContain(variantClass);
  });
});
