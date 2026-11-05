import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  Dialog,
  DialogContainer,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Label } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { NotificationBox } from '@vuestra/components/notification';
import { PopoverModule } from '@vuestra/components/popover';
import { Select } from '@vuestra/components/select';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { Textarea } from '@vuestra/components/textarea';
import { Tooltip } from '@vuestra/components/tooltip';

@Component({
  selector: 'theme-preview-dialog',
  imports: [Button, DialogImports],
  template: `
    <h1 vx-dialog-title>Archive project</h1>
    <div vx-dialog-content>
      The project and its documents are moved to the archive.
    </div>
    <div align="end" vx-dialog-actions>
      <button variant="outline" vxButton (click)="dialogRef.close()">
        Cancel
      </button>
      <button vxButton (click)="dialogRef.close()">Archive</button>
    </div>
  `,
})
export class ThemePreviewDialog {
  protected readonly dialogRef = inject(DialogRef);
}

/** Shows the core components with the active theme. */
@Component({
  selector: 'theme-preview',
  imports: [
    Button,
    CardImports,
    Checkbox,
    Input,
    Label,
    NotificationBox,
    PopoverModule,
    Select,
    Tag,
    Textarea,
    Tooltip,
  ],
  template: `
    <div class="flex flex-col gap-6">
      <vx-card>
        <vx-card-header>
          <vx-card-title>Create project</vx-card-title>
          <vx-card-subtitle
            >Fill in the details of the project.</vx-card-subtitle
          >
        </vx-card-header>
        <vx-card-content class="flex flex-col gap-4">
          <div class="grid gap-2">
            <label for="preview-name" vxLabel>Name</label>
            <input id="preview-name" placeholder="Office move" vxInput />
          </div>
          <div class="grid gap-2">
            <label for="preview-type" vxLabel>Type</label>
            <vx-select
              id="preview-type"
              placeholder="Select a type"
              [items]="projectTypes"
            />
          </div>
          <div class="grid gap-2">
            <label for="preview-notes" vxLabel>Notes</label>
            <textarea id="preview-notes" rows="2" vxTextarea></textarea>
          </div>
          <div class="flex items-center gap-2">
            <vx-checkbox id="preview-notify" [checked]="true" />
            <label for="preview-notify" vxLabel>Notify the team</label>
          </div>
        </vx-card-content>
        <vx-card-footer class="justify-end gap-2">
          <button variant="outline" vxButton>Cancel</button>
          <button vxButton>Create</button>
        </vx-card-footer>
      </vx-card>

      <div class="flex flex-wrap gap-2">
        <button vxButton>Default</button>
        <button variant="secondary" vxButton>Secondary</button>
        <button variant="destructive" vxButton>Destructive</button>
        <button variant="outline" vxButton>Outline</button>
        <button variant="link" vxButton>Link</button>
      </div>

      <div class="flex flex-wrap gap-2">
        <button variant="outline" vxButton vxTooltip="A tooltip">
          Hover for tooltip
        </button>
        <button variant="outline" vxButton [vxPopoverTriggerFor]="popover">
          Open popover
        </button>
        <button variant="outline" vxButton (click)="openDialog()">
          Open dialog
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        @for (variant of tagVariants; track variant) {
          <vx-tag [variant]="variant">{{ variant }}</vx-tag>
        }
      </div>

      <div class="grid gap-2 sm:grid-cols-2">
        <vx-notification-box type="info">Info</vx-notification-box>
        <vx-notification-box type="success">Success</vx-notification-box>
        <vx-notification-box type="warning">Warning</vx-notification-box>
        <vx-notification-box type="error">Error</vx-notification-box>
      </div>

      <div class="grid grid-cols-4 gap-2 sm:grid-cols-6">
        @for (token of colorTokens; track token) {
          <div class="flex flex-col items-center gap-1">
            <div
              class="h-8 w-full rounded-md border"
              [style.background-color]="'var(--' + token + ')'"
            ></div>
            <code class="text-muted-foreground text-xs">{{ token }}</code>
          </div>
        }
      </div>
    </div>

    <ng-template #popover>
      <p class="text-sm">A popover with the popover colors.</p>
    </ng-template>
  `,
})
export class ThemePreview {
  private readonly dialog = inject(Dialog);

  protected readonly projectTypes = ['Construction', 'Move', 'Maintenance'];
  protected readonly tagVariants: TagVariant[] = [
    'default',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
  ];
  protected readonly colorTokens = [
    'primary',
    'secondary',
    'muted',
    'accent',
    'card',
    'border',
    'success',
    'warning',
    'destructive',
    'info',
    'ring',
    'input',
  ];

  protected openDialog(): void {
    this.dialog.open(ThemePreviewDialog, {
      width: '400px',
      container: DialogContainer,
    });
  }
}
