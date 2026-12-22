import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RolePermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';
import { HasPermission } from './has-permission';

@Component({
  imports: [HasPermission],
  template: `<button *vxHasPermission="permission()">New</button>`,
})
class Host {
  readonly permission = signal<RolePermission>('projects.create');
}

describe('HasPermission', () => {
  it('follows the permissions and the required permission', async () => {
    const held = signal<RolePermission[]>([]);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: PermissionsService,
          useValue: { has: (key: RolePermission) => held().includes(key) },
        },
      ],
    });
    const fixture = TestBed.createComponent(Host);
    const buttons = async () => {
      await fixture.whenStable();
      return fixture.nativeElement.querySelectorAll('button').length;
    };
    expect(await buttons()).toBe(0);

    held.set(['projects.create']);
    expect(await buttons()).toBe(1);

    held.set(['projects.create', 'posts.create']);
    expect(await buttons()).toBe(1);

    fixture.componentInstance.permission.set('issues.create');
    expect(await buttons()).toBe(0);
  });
});
