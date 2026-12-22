import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DEFAULT_DIALOG_CONFIG_PROVIDER,
  Dialog,
  DialogImports,
  DialogRef,
} from './public_api';

@Component({
  imports: [DialogImports],
  template: `
    <div vx-dialog-title>Edit project</div>
    <button type="button" (click)="dialogRef.close()">Close</button>
  `,
})
class TestDialog {
  protected readonly dialogRef = inject(DialogRef);
}

@Component({
  template: `<button type="button" (click)="open()">Edit</button>`,
})
class TestHost {
  private readonly dialog = inject(Dialog);

  open() {
    this.dialog.open(TestDialog);
  }
}

describe('Dialog', () => {
  async function openDialog() {
    TestBed.configureTestingModule({
      providers: [DEFAULT_DIALOG_CONFIG_PROVIDER],
    });
    const fixture = TestBed.createComponent(TestHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    const trigger: HTMLElement = fixture.nativeElement.querySelector('button');
    trigger.focus();
    trigger.click();
    await fixture.whenStable();

    const container = document.querySelector<HTMLElement>(
      'vx-dialog-container'
    );
    return { fixture, trigger, container };
  }

  it('should be announced as a dialog named by its title', async () => {
    const { container } = await openDialog();

    expect(container?.getAttribute('role')).toBe('dialog');
    const labelId = container?.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(
      document.getElementById(labelId as string)?.textContent?.trim()
    ).toBe('Edit project');
  });

  it('should return the focus to the element that opened it', async () => {
    const { fixture, trigger, container } = await openDialog();
    expect(document.activeElement).not.toBe(trigger);

    container?.querySelector('button')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(trigger);
  });
});
