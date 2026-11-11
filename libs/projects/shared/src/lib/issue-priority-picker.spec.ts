import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { IssuePriority } from '@vuestra/projects/api';
import { IssuePriorityPicker } from './issue-priority-picker';

@Component({
  imports: [IssuePriorityPicker],
  template: `
    <issue-priority-picker
      [priority]="priority()"
      (selected)="selected.push($event)"
    />
  `,
})
class TestHost {
  readonly priority = signal<IssuePriority>('NORMAL');
  readonly selected: IssuePriority[] = [];
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

describe('IssuePriorityPicker', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              projects: { labels: { changePriority: 'Change priority' } },
              issuePriority: {
                urgent: 'Urgent',
                high: 'High',
                normal: 'Normal',
                low: 'Low',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    return { fixture, trigger };
  }

  it('shows the priority as muted label', async () => {
    const { trigger } = await create();

    const label = trigger.querySelector('issue-priority-label');
    expect(label?.textContent?.trim()).toBe('Normal');
    expect(label?.classList).toContain('text-muted-foreground');
    expect(trigger.getAttribute('aria-label')).toBe('Change priority');
  });

  it('emits the priority chosen in the menu', async () => {
    const { fixture, trigger } = await create();

    trigger.click();
    await fixture.whenStable();
    Array.from(document.querySelectorAll<HTMLElement>('[vxmenuitem]'))
      .find(item => item.textContent?.includes('High'))
      ?.click();

    expect(fixture.componentInstance.selected).toEqual(['HIGH']);
  });
});
