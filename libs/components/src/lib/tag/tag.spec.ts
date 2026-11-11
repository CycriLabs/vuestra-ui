import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tag } from './tag';

@Component({
  imports: [Tag],
  template: `
    <vx-tag
      [removable]="removable()"
      [selected]="selected()"
      (removed)="removed = removed + 1"
      >#idea</vx-tag
    >
    <a href="#" vx-tag>#link</a>
  `,
})
class Host {
  readonly removable = signal(false);
  readonly selected = signal(false);
  removed = 0;
}

describe('Tag', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const tag = (): HTMLElement =>
      fixture.nativeElement.querySelector('vx-tag');
    return { fixture, host: fixture.componentInstance, tag };
  }

  it('should show the content without a remove button', async () => {
    const { tag } = await create();

    expect(tag().textContent?.trim()).toBe('#idea');
    expect(tag().querySelector('button')).toBeNull();
  });

  it('should emit removed from the remove button', async () => {
    const { fixture, host, tag } = await create();
    host.removable.set(true);
    await fixture.whenStable();

    tag().querySelector('button')?.click();

    expect(host.removed).toBe(1);
  });

  it('should highlight a selected tag', async () => {
    const { fixture, host, tag } = await create();
    expect(tag().classList).toContain('bg-muted');

    host.selected.set(true);
    await fixture.whenStable();

    expect(tag().classList).toContain('bg-(--tag-selected-background)');
  });

  it('should be interactive on links only', async () => {
    const { fixture, tag } = await create();
    const link: HTMLElement = fixture.nativeElement.querySelector('a');

    expect(link.classList).toContain('cursor-pointer');
    expect(tag().classList).not.toContain('cursor-pointer');
  });

  it('should apply a variant, outline and icons', async () => {
    const fixture = TestBed.createComponent(Tag);
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('outline', true);
    fixture.componentRef.setInput('prependIcon', 'check');
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.classList).toContain('bg-(--tag-success-background)');
    expect(el.classList).toContain('border');
    expect(el.textContent?.trim()).toBe('check');
  });

  it('should draw an outlined default tag without a fill', async () => {
    const fixture = TestBed.createComponent(Tag);
    fixture.componentRef.setInput('outline', true);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.classList).toContain('border');
    expect(el.classList).not.toContain('bg-muted');
  });

  it('should prefer a custom color over the variant', async () => {
    const fixture = TestBed.createComponent(Tag);
    fixture.componentRef.setInput('color', 'rgb(255, 0, 0)');
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.style.color).toBe('rgb(255, 0, 0)');
  });
});
