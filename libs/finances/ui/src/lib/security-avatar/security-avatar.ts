import { Component, computed, inject, input } from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { HttpConfiguration } from '@eam-js/core/http';
import { SecuritiesApi } from '@eam-js/finances/api';

/**
 * Shows the logo of a security from the public icon endpoint of the backend,
 * or the first letter of its ticker if there is none or it cannot be loaded.
 */
@Component({
  selector: 'security-avatar',
  imports: [Avatar],
  template: `
    <vx-avatar
      shortLabel
      [ariaLabel]="name() ?? ticker()"
      [image]="image()"
      [label]="ticker()"
      [size]="size()"
    />
  `,
  host: { class: 'inline-flex shrink-0' },
})
export class SecurityAvatar {
  private readonly httpConfiguration = inject(HttpConfiguration);

  readonly securityId = input.required<string>();
  readonly ticker = input.required<string>();
  readonly name = input<string>();
  /** False if the backend knows that the security has no logo. */
  readonly hasIcon = input<boolean | null>();
  readonly size = input<'s' | 'm' | 'l'>('m');

  protected readonly image = computed(() =>
    this.hasIcon() === false
      ? undefined
      : SecuritiesApi.PUBLIC_SECURITY_ICON.replace(
          '{api}',
          this.httpConfiguration.getUrl('api')
        ).replace('{id}', encodeURIComponent(this.securityId()))
  );
}
