import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Divider } from '@vuestra/components/divider';
import { Icon } from '@vuestra/components/icon';
import { AppearanceSettingsDemo } from './demos/appearance-settings-demo';
import { EmptyAvatarGroupDemo } from './demos/empty-avatar-group-demo';
import { FieldDemo } from './demos/field-demo';
import { InputGroupButtonDemo } from './demos/input-group-button-demo';
import { ItemDemo } from './demos/item-demo';

@Component({
  selector: 'home-view',
  imports: [
    RouterLink,
    Button,
    Icon,
    EmptyAvatarGroupDemo,
    FieldDemo,
    Divider,
    InputGroupButtonDemo,
    ItemDemo,
    AppearanceSettingsDemo,
  ],
  template: `
    <div class="m-auto w-full max-w-3/4">
      <header class="mb-3 flex flex-col items-center gap-4">
        <h1 class="text-primary text-4xl font-bold">
          Welcome to the Vuestra Component Library
        </h1>
        <p class="text-lg">
          Browse the component library to see examples and documentation for
          each component.
        </p>

        <div class="flex justify-center gap-3">
          <a routerLink="/documentation" vxButton>Get Started</a>
          <a routerLink="/documentation/components" variant="outline" vxButton>
            View Components
          </a>
          <a
            href="https://github.com/CycriLabs/vuestra-ui"
            target="_blank"
            variant="outline"
            vxButton
          >
            <vx-icon>star</vx-icon> Star on GitHub
          </a>
        </div>
      </header>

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
          <vx-divider class="my-4"> Appearance Settings </vx-divider>
          <appearance-settings-demo />
        </div>
      </div>
    </div>
  `,
  host: {
    class: 'layout-content',
  },
})
export class HomeView {}
