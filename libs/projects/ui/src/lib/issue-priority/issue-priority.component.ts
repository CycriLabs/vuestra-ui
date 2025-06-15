import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { IssuePriority, IssuePriorityNames } from '@eam-js/projects/api';

const URGENT_SVG = `
<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <polygon points="12,2 22,20 2,20" fill="#ff4444" stroke="#cc0000" stroke-width="1"/>
  <text x="12" y="16" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="white" text-anchor="middle">!</text>
</svg>`;

const HIGH_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <polygon points="12,2 20,12 12,8 4,12" fill="#ff8800"/>
</svg>`;

const NORMAL_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="10" width="16" height="4" fill="#4a90e2"/>
</svg>`;

const LOW_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <polygon points="12,22 4,12 12,16 20,12" fill="#28a745"/>
</svg>`;

const PRIORITY_ICON_MAP: Record<IssuePriority, string> = {
  URGENT: URGENT_SVG,
  HIGH: HIGH_SVG,
  NORMAL: NORMAL_SVG,
  LOW: LOW_SVG,
};

function deriveIcon(priority: IssuePriority): string {
  return PRIORITY_ICON_MAP[priority] || PRIORITY_ICON_MAP.NORMAL;
}

@Component({
  selector: 'issue-priority',
  template: `<div
    [attr.title]="label()"
    [attr.aria-label]="label()"
    [innerHTML]="icon()"
  ></div> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityComponent {
  priority = input.required<IssuePriority>();

  private readonly sanitizer = inject(DomSanitizer);

  icon = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(deriveIcon(this.priority()))
  );
  label = computed(() => IssuePriorityNames[this.priority()] || 'Normal');
}
