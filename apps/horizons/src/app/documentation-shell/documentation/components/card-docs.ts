import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Input } from '@eam-js/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, CardImports, DemoComponents, Input],
  template: `
    <demo-container>
      <demo-title>Card Component</demo-title>
      <demo-description>
        The <code>vx-card</code> component is used to display content within a
        styled container with padding and a shadow effect.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-card>
          <vx-card-content>
            This is a basic card component with some sample content.
          </vx-card-content>
        </vx-card>
      </demo-section>

      <demo-section id="kitchen-sink" title="Kitchen Sink">
        <vx-card class="w-full max-w-sm">
          <vx-card-header>
            <vx-card-title>Login to your account</vx-card-title>
            <vx-card-subtitle>
              Enter your email below to login to your account
            </vx-card-subtitle>
          </vx-card-header>

          <vx-card-content>
            <form>
              <div class="flex flex-col gap-6">
                <div class="grid gap-2">
                  <label for="email">Email</label>
                  <input
                    id="email"
                    placeholder="m@example.com"
                    required
                    type="email"
                    vxInput
                  />
                </div>

                <div class="grid gap-2">
                  <div class="flex items-center">
                    <label for="password">Password</label>
                    <a
                      class="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                      href="#"
                    >
                      Forgot your password?
                    </a>
                  </div>
                  <input id="password" type="password" />
                </div>
              </div>
            </form>
          </vx-card-content>

          <vx-card-footer class="flex-col gap-2">
            <button class="w-full" type="submit" vxButton>Login</button>
            <button class="w-full" type="reset" vxButton>Reset</button>
          </vx-card-footer>
        </vx-card>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDocs {}
