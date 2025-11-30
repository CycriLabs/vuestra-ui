import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from '@eam-js/components/card';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [
    ReactiveFormsModule,
    DemoComponents,
    Card,
    CardHeader,
    CardContent,
    CardFooter,
    CardTitle,
    CardSubtitle,
  ],
  template: `
    <demo-container>
      <demo-title>Card Component</demo-title>
      <demo-description>
        The <code>eamx-card</code> component is used to display content within a
        styled container with padding and a shadow effect.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-card>
          <eamx-card-content>
            This is a basic card component with some sample content.
          </eamx-card-content>
        </eamx-card>
      </demo-section>

      <demo-section id="kitchen-sink" title="Kitchen Sink">
        <eamx-card class="w-full max-w-sm">
          <eamx-card-header>
            <eamx-card-title>Login to your account</eamx-card-title>
            <eamx-card-subtitle>
              Enter your email below to login to your account
            </eamx-card-subtitle>
          </eamx-card-header>

          <eamx-card-content>
            <form>
              <div class="flex flex-col gap-6">
                <div class="grid gap-2">
                  <label for="email">Email</label>
                  <input
                    id="email"
                    placeholder="m@example.com"
                    required
                    type="email"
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
          </eamx-card-content>

          <eamx-card-footer class="flex-col gap-2">
            <button class="w-full" type="submit">Login</button>
            <button class="w-full" type="reset">Reset</button>
          </eamx-card-footer>
        </eamx-card>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDocs {}
