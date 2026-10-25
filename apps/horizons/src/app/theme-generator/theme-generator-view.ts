import { Component } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';

@Component({
  selector: 'theme-generator-view',
  imports: [NotificationBox],
  template: `
    <div class="m-auto flex w-full max-w-3/4 flex-col gap-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-4xl font-bold">Theme Generator</h1>
        <p class="vx-text-muted-lg">
          Generate a custom theme for the component library.
        </p>
      </header>

      <vx-notification-box type="info"> Coming Soon </vx-notification-box>
    </div>
  `,
  host: {
    class: 'layout-content',
  },
})
export class ThemeGeneratorView {}
