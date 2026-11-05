import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  disabled,
  form,
  FormField,
  maxLength,
  readonly,
} from '@angular/forms/signals';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { FormFieldImports } from '../form-field/public_api';
import { FileUpload } from './file-upload';

@Component({
  imports: [FileUpload, FormField, FormFieldImports],
  template: `
    <vx-form-field id="field">
      <label for="files" vxLabel>Files</label>
      <vx-file-upload id="files" [formField]="form.files" [multiple]="true" />
    </vx-form-field>
  `,
})
class Host {
  readonly isDisabled = signal(false);
  readonly isReadonly = signal(false);
  readonly model = signal({ files: [] as File[] });
  readonly form = form(this.model, path => {
    maxLength(path.files, 1);
    disabled(path.files, () => this.isDisabled());
    readonly(path.files, () => this.isReadonly());
  });
}

describe('FileUpload', () => {
  const a = new File(['a'], 'a.txt', { type: 'text/plain' });
  const b = new File(['b'], 'b.txt', { type: 'text/plain' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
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
    const fileInput = () =>
      document.querySelector('input[type="file"]') as HTMLInputElement;
    const browse = () => document.querySelector('#files') as HTMLButtonElement;
    const listed = () =>
      [...document.querySelectorAll('vx-file-list-item')].map(item =>
        item.textContent?.includes('a.txt') ? 'a' : 'b'
      );
    const choose = async (...files: File[]) => {
      Object.defineProperty(fileInput(), 'files', {
        value: files,
        configurable: true,
      });
      fileInput().dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, browse, listed, choose };
  }

  it('puts the chosen files into the bound field', async () => {
    const { host, browse, listed, choose } = await create();

    expect(browse().tagName).toBe('BUTTON');
    await choose(a);
    await choose(b);

    expect(host.model().files).toEqual([a, b]);
    expect(listed()).toEqual(['a', 'b']);
    expect(host.form.files().touched()).toBe(true);
    expect(browse().getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('#field')?.getAttribute('data-invalid')).toBe(
      'true'
    );
  });

  it('removes a file with its remove button', async () => {
    const { fixture, host, choose } = await create();
    await choose(a, b);

    (
      document.querySelector('[aria-label="Remove a.txt"]') as HTMLElement
    ).click();
    await fixture.whenStable();

    expect(host.model().files).toEqual([b]);
  });

  it('clears the list when the field is reset', async () => {
    const { fixture, host, listed, choose } = await create();
    await choose(a);

    host.form().reset({ files: [] });
    await fixture.whenStable();

    expect(listed()).toEqual([]);
  });

  it("doesn't add or remove files when read-only or disabled", async () => {
    const { fixture, host, browse, choose } = await create();
    await choose(a);

    host.isReadonly.set(true);
    await fixture.whenStable();
    expect(browse().disabled).toBe(false);
    expect(browse().getAttribute('aria-disabled')).toBe('true');
    expect(document.querySelector('[aria-label="Remove a.txt"]')).toBeNull();
    const click = vi.spyOn(HTMLInputElement.prototype, 'click');
    browse().click();
    expect(click).not.toHaveBeenCalled();

    host.isReadonly.set(false);
    host.isDisabled.set(true);
    await fixture.whenStable();
    expect(browse().disabled).toBe(true);
    expect(host.model().files).toEqual([a]);
  });
});
