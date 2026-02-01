import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Divider } from '@eam-js/components/divider';
import { AppearanceSettingsDemo } from './demos/appearance-settings-demo';
import { EmptyAvatarGroupDemo } from './demos/empty-avatar-group-demo';
import { FieldDemo } from './demos/field-demo';
import { InputGroupButtonDemo } from './demos/input-group-button-demo';
import { ItemDemo } from './demos/item-demo';

@Component({
  selector: 'examples-view',
  imports: [
    EmptyAvatarGroupDemo,
    FieldDemo,
    Divider,
    InputGroupButtonDemo,
    ItemDemo,
    AppearanceSettingsDemo,
  ],
  template: `
    <div
      class="mx-auto hidden h-full gap-8 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6 2xl:gap-8"
    >
      <div class="flex flex-col gap-6 *:[div]:w-full *:[div]:max-w-full">
        <field-demo />
      </div>
      <div class="flex flex-col gap-6 *:[div]:w-full *:[div]:max-w-full">
        <empty-avatar-group-demo />
      </div>
      <div class="flex flex-col gap-6 *:[div]:w-full *:[div]:max-w-full">
        <input-group-button-demo />
        <item-demo />
        <eamx-divider class="my-4"> Appearance Settings </eamx-divider>
        <appearance-settings-demo />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamplesView {}
