import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of } from 'rxjs';
import { TagsDialog } from './tags-dialog';

describe('TagsDialog', () => {
  const close = vi.fn();

  async function setup() {
    close.mockClear();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        {
          provide: DocumentsApiService,
          useValue: {
            readTags: () =>
              of({
                data: [{ name: 'tax', count: 3 }],
                meta: { totalCount: 1 },
              }),
          },
        },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { count: 2 } },
      ],
    });
    const fixture = TestBed.createComponent(TagsDialog);
    await fixture.whenStable();
    return fixture;
  }

  function addButton(element: HTMLElement) {
    return [...element.querySelectorAll('button')].find(b =>
      b.textContent?.includes('bulk.add-tags')
    ) as HTMLButtonElement;
  }

  it('closes with the entered tags, including the one being typed', async () => {
    const fixture = await setup();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector(
      '#tags-dialog-input'
    ) as HTMLInputElement;

    input.value = '#Insurance';
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    input.value = 'Tax';
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    addButton(element).click();

    expect(close).toHaveBeenCalledWith(['insurance', 'tax']);
  });

  it('closes without tags if none were entered', async () => {
    const fixture = await setup();

    addButton(fixture.nativeElement).click();

    expect(close).toHaveBeenCalledWith(undefined);
  });
});
