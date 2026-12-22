import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { RolePermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';

/**
 * Renders the element only if the user holds the permission through a role:
 *
 * ```html
 * <button *vxHasPermission="'projects.create'" vx-button>New project</button>
 * ```
 */
@Directive({ selector: '[vxHasPermission]' })
export class HasPermission {
  readonly vxHasPermission = input.required<RolePermission>();

  private readonly permissions = inject(PermissionsService);
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      const allowed = this.permissions.has(this.vxHasPermission());
      untracked(() => {
        if (!allowed) {
          this.container.clear();
        } else if (this.container.length === 0) {
          this.container.createEmbeddedView(this.template);
        }
      });
    });
  }
}
