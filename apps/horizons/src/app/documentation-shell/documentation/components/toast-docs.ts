import { Component, inject, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { ToastRef, ToastService, ToastType } from '@vuestra/components/toast';
import { DemoComponents } from '../../../../components/demo-components';

interface ToastOptions {
  type: ToastType;
  title: string;
  message: string;
  duration: number;
}

@Component({
  imports: [FormField, DemoComponents, Button],
  template: `
    <demo-container>
      <demo-title>Toast Service</demo-title>
      <demo-description>
        The <code>ToastService</code> displays temporary toast notifications in
        the top right corner of the viewport. Message and title are translated
        via transloco, so translation keys can be passed directly. Toasts
        dismiss themselves after a configurable duration, pause while hovered
        and can be dismissed by clicking them.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex flex-wrap gap-2">
          <button variant="secondary" vxButton (click)="showInfo()">
            Info
          </button>
          <button variant="secondary" vxButton (click)="showSuccess()">
            Success
          </button>
          <button variant="secondary" vxButton (click)="showWarning()">
            Warning
          </button>
          <button variant="secondary" vxButton (click)="showError()">
            Error
          </button>
        </div>
        <p>
          Each button calls the corresponding <code>ToastService</code> method
          (<code>info</code>, <code>success</code>, <code>warning</code>,
          <code>error</code>).
        </p>
      </demo-section>

      <demo-section id="title" title="With Title">
        <button variant="secondary" vxButton (click)="showWithTitle()">
          Show toast with title
        </button>
      </demo-section>

      <demo-section id="action" title="With Action">
        <button variant="secondary" vxButton (click)="showWithAction()">
          Show toast with action
        </button>
        <p>
          An <code>action</code> adds a button to the toast, e.g. to open what
          the toast is about. Running it dismisses the toast.
        </p>
      </demo-section>

      <demo-section id="duration" title="Duration & Programmatic Dismissal">
        <div class="flex flex-wrap gap-2">
          <button variant="secondary" vxButton (click)="showShort()">
            Short-lived (1s)
          </button>
          <button variant="secondary" vxButton (click)="showSticky()">
            Sticky (duration 0)
          </button>
          <button variant="outline" vxButton (click)="dismissSticky()">
            Dismiss sticky toast
          </button>
        </div>
        <p>
          A duration of <code>0</code> disables automatic dismissal. Every
          method returns a <code>ToastRef</code> whose
          <code>dismiss()</code> method closes the toast programmatically.
        </p>
      </demo-section>

      <demo-section id="playground" title="Playground">
        <button vxButton (click)="showFromPlayground()">Show toast</button>

        <ng-template demo-controls>
          <form class="flex flex-col gap-3">
            <label>
              Type:
              <select [formField]="options.type">
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </label>

            <label>
              Title:
              <input type="text" [formField]="options.title" />
            </label>

            <label>
              Message:
              <input type="text" [formField]="options.message" />
            </label>

            <label>
              Duration (ms):
              <input type="number" [formField]="options.duration" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code
              >ToastService.info | success | warning | error(data: ToastData):
              ToastRef</code
            >
            - Shows a toast of the given type and returns a reference to it.
          </li>
          <li>
            <code>ToastData.message</code>: string - The message to display;
            resolved as a transloco translation key.
          </li>
          <li>
            <code>ToastData.title</code>: string (optional) - A title rendered
            above the message; also resolved via transloco.
          </li>
          <li>
            <code>ToastData.duration</code>: number (optional) - Time in
            milliseconds until the toast dismisses itself. <code>0</code> keeps
            it open until dismissed. Defaults to the configured duration (5000
            ms).
          </li>
          <li>
            <code>ToastData.params</code>: object (optional) - Params passed to
            transloco for message and title interpolation.
          </li>
          <li>
            <code>ToastData.action</code>: ToastAction (optional) - A button
            with a <code>label</code> (translated with the params) that calls
            <code>run()</code> and dismisses the toast.
          </li>
          <li>
            <code>ToastRef.dismiss()</code> - Dismisses the toast immediately.
          </li>
          <li>
            <code>provideToast(config?)</code> - Registers the toast
            configuration in the application config; accepts a partial
            <code>ToastConfig</code> to override the default duration.
          </li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>toast</code>): <code>--toast-width</code>,
          <code>--toast-gap</code>, <code>--toast-radius</code>,
          <code>--toast-padding</code>, <code>--toast-shadow</code>, and per
          type (<code>info</code>, <code>success</code>, <code>warning</code>,
          <code>error</code>) a background, foreground and border, e.g.
          <code>--toast-info-background</code>. In dark mode the types use a
          faint, opaque tint of their color.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class ToastDocs {
  private readonly toastService = inject(ToastService);
  private stickyToast: ToastRef | null = null;

  readonly optionsModel = signal<ToastOptions>({
    type: 'info',
    title: 'Saved',
    message: 'Your changes have been saved.',
    duration: 5000,
  });
  readonly options = form(this.optionsModel);

  showInfo(): void {
    this.toastService.info({ message: 'This is an info toast.' });
  }

  showSuccess(): void {
    this.toastService.success({ message: 'The action completed.' });
  }

  showWarning(): void {
    this.toastService.warning({ message: 'Please double-check your input.' });
  }

  showError(): void {
    this.toastService.error({ message: 'Something went wrong.' });
  }

  showWithTitle(): void {
    this.toastService.success({
      title: 'Saved',
      message: 'Your changes have been saved.',
    });
  }

  showWithAction(): void {
    this.toastService.success({
      message: 'The report has been exported.',
      action: {
        label: 'Open report',
        run: () => this.toastService.info({ message: 'Opening the report…' }),
      },
    });
  }

  showShort(): void {
    this.toastService.info({
      message: 'I disappear after one second.',
      duration: 1000,
    });
  }

  showSticky(): void {
    this.stickyToast?.dismiss();
    this.stickyToast = this.toastService.warning({
      title: 'Sticky toast',
      message: 'I stay until dismissed.',
      duration: 0,
    });
  }

  dismissSticky(): void {
    this.stickyToast?.dismiss();
    this.stickyToast = null;
  }

  showFromPlayground(): void {
    const { type, title, message, duration } = this.optionsModel();
    this.toastService[type]({
      message,
      title: title || undefined,
      duration: Number(duration),
    });
  }
}
