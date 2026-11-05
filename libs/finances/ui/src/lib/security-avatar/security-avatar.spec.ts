import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpConfiguration, MODULE_CONFIGS } from '@vuestra/core/http';
import { SecurityAvatar } from './security-avatar';

@Component({
  imports: [SecurityAvatar],
  template: `
    <security-avatar
      name="SAP SE"
      securityId="sap-id"
      ticker="SAP"
      [hasIcon]="hasIcon()"
    />
  `,
})
class Host {
  readonly hasIcon = signal<boolean | null | undefined>(true);
}

describe('SecurityAvatar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
      ],
    });
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = (): HTMLElement =>
      fixture.nativeElement.querySelector('security-avatar');
    const img = (): HTMLImageElement | null => element().querySelector('img');
    return { fixture, host: fixture.componentInstance, element, img };
  }

  it('should load the logo from the public icon endpoint', async () => {
    const { img } = await create();

    expect(img()?.getAttribute('src')).toBe(
      'http://localhost:3333/public/accounting/securities/sap-id/icon'
    );
    expect(img()?.getAttribute('alt')).toBe('SAP SE');
  });

  it('should load the logo if it was not looked up yet', async () => {
    const { fixture, host, img } = await create();

    host.hasIcon.set(null);
    await fixture.whenStable();

    expect(img()).not.toBeNull();
  });

  it('should show the first letter of the ticker without a logo', async () => {
    const { fixture, host, element, img } = await create();

    host.hasIcon.set(false);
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
