import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SecurityAvatar, SecurityAvatarSource } from './security-avatar';

@Component({
  imports: [SecurityAvatar],
  template: `<security-avatar [security]="security()" />`,
})
class Host {
  readonly security = signal<SecurityAvatarSource>({
    ticker: 'SAP',
    name: 'SAP SE',
    iconUrl: 'https://img.logo.dev/ticker/SAP.DE?token=pk_test',
  });
}

describe('SecurityAvatar', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = (): HTMLElement =>
      fixture.nativeElement.querySelector('security-avatar');
    const img = (): HTMLImageElement | null => element().querySelector('img');
    return { fixture, host: fixture.componentInstance, element, img };
  }

  it('should show the logo', async () => {
    const { img } = await create();

    expect(img()?.getAttribute('src')).toContain('ticker/SAP.DE');
    expect(img()?.getAttribute('alt')).toBe('SAP SE');
  });

  it('should show the first letter of the ticker without a logo', async () => {
    const { fixture, host, element, img } = await create();

    host.security.set({ ticker: 'SAP', iconUrl: null });
    await fixture.whenStable();

    expect(img()).toBeNull();
    expect(element().textContent?.trim()).toBe('S');
  });

  it('should show the first letter of the ticker if the logo is missing', async () => {
    const { fixture, element, img } = await create();

    img()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(img()).toBeNull();
    expect(element().textContent?.trim()).toBe('S');
  });
});
