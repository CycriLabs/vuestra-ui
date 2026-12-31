import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { InteractiveInput } from './interactive-input';

@Component({
  imports: [InteractiveInput],
  template: `
    <vx-interactive-input
      [ariaLabel]="label()"
      [format]="format()"
      [(value)]="value"
      (valueChange)="saved.push($event)"
    />
    <button type="button">Elsewhere</button>
  `,
})
class Host {
  readonly label = signal<string | undefined>('Name');
  readonly value = signal<string | number | undefined>('Website relaunch');
  readonly format = signal<((value: string | number) => string) | undefined>(
    undefined
  );
  readonly saved: (string | number)[] = [];
}

describe('InteractiveInput', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const display = () =>
      fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
    const editor = () =>
      fixture.nativeElement.querySelector('input') as HTMLInputElement | null;
    const key = async (target: HTMLElement, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      );
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, display, editor, key };
  }

  it('focuses the input when the value is opened with Enter', async () => {
    const { display, editor, key } = await create();

    await key(display(), 'Enter');

    expect(editor()).not.toBeNull();
    expect(document.activeElement).toBe(editor());
    expect(editor()?.value).toBe('Website relaunch');
  });

  it('saves with Enter and returns the focus to the value', async () => {
    const { host, display, editor, key } = await create();
    await key(display(), 'Enter');

    editor()!.value = 'Intranet';
    await key(editor()!, 'Enter');

    expect(host.saved).toEqual(['Intranet']);
    expect(host.value()).toBe('Intranet');
    expect(editor()).toBeNull();
    expect(document.activeElement).toBe(display());
    expect(display().textContent?.trim()).toBe('Intranet');
  });

  it('cancels with Escape and returns the focus to the value', async () => {
    const { host, display, editor, key } = await create();
    await key(display(), ' ');

    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);
    editor()!.value = 'Intranet';
    await key(editor()!, 'Escape');
    window.removeEventListener('keydown', onWindow);
    expect(onWindow).not.toHaveBeenCalled();

    expect(host.saved).toEqual([]);
    expect(editor()).toBeNull();
    expect(document.activeElement).toBe(display());
  });

  it('cancels on a click outside without taking the focus back', async () => {
    const { fixture, display, editor } = await create();
    display().click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(editor());

    const elsewhere = fixture.nativeElement.querySelector(
      'button'
    ) as HTMLButtonElement;
    elsewhere.focus();
    elsewhere.click();
    await fixture.whenStable();

    expect(editor()).toBeNull();
    expect(document.activeElement).toBe(elsewhere);
  });

  it('names the input and the value after ariaLabel', async () => {
    const { display, editor, key } = await create();

    const [labelId, displayId] = display()
      .getAttribute('aria-labelledby')!
      .split(' ');
    expect(document.getElementById(labelId)?.textContent).toBe('Name');
    expect(displayId).toBe(display().id);

    await key(display(), 'Enter');

    expect(editor()?.getAttribute('aria-label')).toBe('Name');
  });

  it('keeps the value as the name without ariaLabel', async () => {
    const { host, fixture, display } = await create();

    host.label.set(undefined);
    await fixture.whenStable();

    expect(display().hasAttribute('aria-labelledby')).toBe(false);
  });

  it('shows the formatted value and edits the raw value', async () => {
    const { host, fixture, display, editor, key } = await create();

    host.value.set(123);
    host.format.set(value => `${Number(value) / 60}h`);
    await fixture.whenStable();
    expect(display().textContent?.trim()).toBe('2.05h');

    await key(display(), 'Enter');
    expect(editor()?.value).toBe('123');
  });
});
