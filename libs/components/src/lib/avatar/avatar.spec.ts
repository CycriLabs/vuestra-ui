import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Avatar } from './avatar';

@Component({
  imports: [Avatar],
  template: `<vx-avatar shortLabel [image]="image()" [label]="label()" />`,
})
class Host {
  readonly image = signal<string | undefined>('https://example.com/logo.png');
  readonly label = signal('SAP');
}

describe('Avatar', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const avatar = (): HTMLElement =>
      fixture.nativeElement.querySelector('vx-avatar');
    const img = (): HTMLImageElement | null => avatar().querySelector('img');
    return { fixture, host: fixture.componentInstance, avatar, img };
  }

  it('should show the image', async () => {
    const { img } = await create();

    expect(img()?.getAttribute('src')).toContain('logo.png');
  });

  it('should show the label if the image fails to load', async () => {
    const { fixture, avatar, img } = await create();

    img()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(img()).toBeNull();
    expect(avatar().textContent?.trim()).toBe('S');
  });

  it('should try a new image after a failed one', async () => {
    const { fixture, host, img } = await create();
    img()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    host.image.set('https://example.com/other.png');
    await fixture.whenStable();

    expect(img()?.getAttribute('src')).toContain('other.png');
  });

  it('should show the label without an image', async () => {
    const { fixture, host, avatar, img } = await create();

    host.image.set(undefined);
    await fixture.whenStable();

    expect(img()).toBeNull();
    expect(avatar().textContent?.trim()).toBe('S');
  });
});
