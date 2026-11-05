import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  disabled,
  form,
  FormField,
  maxLength,
  minLength,
  readonly,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { FormFieldImports } from '../form-field/public_api';
import { TagInput } from './tag-input';

@Component({
  imports: [TagInput, FormField, FormFieldImports],
  template: `
    <vx-form-field id="field">
      <label for="skills" vxLabel>Skills</label>
      <vx-tag-input
        id="skills"
        prefix="#"
        [formField]="form.skills"
        [normalize]="normalize"
        [separators]="[',', ' ']"
        [suggestions]="['angular', 'rxjs']"
      />
    </vx-form-field>
  `,
})
class Host {
  readonly isDisabled = signal(false);
  readonly isReadonly = signal(false);
  readonly model = signal({ skills: ['angular'] });
  readonly form = form(this.model, path => {
    minLength(path.skills, 1);
    maxLength(path.skills, 3);
    disabled(path.skills, () => this.isDisabled());
    readonly(path.skills, () => this.isReadonly());
  });
  readonly normalize = (text: string) => text.trim().toLowerCase() || null;
}

describe('TagInput', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: { tagInput: { add: 'Add tag…', remove: 'Remove {{tag}}' } },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const input = () =>
      document.querySelector('[data-test="input"]') as HTMLInputElement;
    // the text of the tags without the icon of their remove button
    const tags = () =>
      [...document.querySelectorAll('vx-tag')].map(tag =>
        [...tag.childNodes]
          .filter(node => node.nodeType === Node.TEXT_NODE)
          .map(node => node.textContent)
          .join('')
          .trim()
      );
    const type = async (text: string) => {
      input().value = text;
      input().dispatchEvent(
        new InputEvent('input', { inputType: 'insertText', data: text })
      );
      await fixture.whenStable();
    };
    const key = async (name: string) => {
      input().dispatchEvent(
        new KeyboardEvent('keydown', { key: name, cancelable: true })
      );
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, input, tags, type, key };
  }

  it('adds normalized tags on Enter and on the separators', async () => {
    const { host, input, tags, type, key } = await create();

    expect(input().id).toBe('skills');
    expect(tags()).toEqual(['#angular']);

    await type('Signals');
    await key('Enter');
    await type('rxjs ');
    await type('angular,');

    expect(host.model().skills).toEqual(['angular', 'signals', 'rxjs']);
    expect(tags()).toEqual(['#angular', '#signals', '#rxjs']);
    expect(input().value).toBe('');
  });

  it('removes the last tag with Backspace in the empty field', async () => {
    const { host, key } = await create();

    await key('Backspace');

    expect(host.model().skills).toEqual([]);
  });

  it('removes a tag with its remove button', async () => {
    const { host, fixture } = await create();
    const remove = document.querySelector('vx-tag button') as HTMLButtonElement;

    expect(remove.getAttribute('aria-label')).toBe('Remove angular');
    remove.click();
    await fixture.whenStable();

    expect(host.model().skills).toEqual([]);
  });

  it('offers the suggestions that are not added yet', async () => {
    const { input } = await create();
    const options = [
      ...document.querySelectorAll(`#${input().getAttribute('list')} option`),
    ].map(option => (option as HTMLOptionElement).value);

    expect(options).toEqual(['rxjs']);
  });

  it('commits the typed text and shows errors once left', async () => {
    const { host, fixture, input, type, key } = await create();
    const field = document.querySelector('#field') as HTMLElement;

    await key('Backspace');
    expect(field.getAttribute('data-invalid')).toBeNull();

    input().dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.form.skills().touched()).toBe(true);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('data-invalid')).toBe('true');

    await type('typed');
    input().dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model().skills).toEqual(['typed']);
    expect(field.getAttribute('data-invalid')).toBeNull();
  });

  it("doesn't change the tags when read-only or disabled", async () => {
    const { host, fixture, input, type, key } = await create();

    host.isReadonly.set(true);
    await fixture.whenStable();
    expect(input().readOnly).toBe(true);
    expect(document.querySelector('vx-tag button')).toBeNull();
    await key('Backspace');
    await type('more');
    await key('Enter');
    expect(host.model().skills).toEqual(['angular']);

    host.isReadonly.set(false);
    host.isDisabled.set(true);
    await fixture.whenStable();
    expect(input().disabled).toBe(true);
    expect(document.querySelector('vx-tag button')).toBeNull();
  });
});
