import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { UploadAttachmentsDialog } from './upload-attachments-dialog';

describe('UploadAttachmentsDialog', () => {
  let fixture: ComponentFixture<UploadAttachmentsDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const report = new File(['report'], 'report.pdf', {
    type: 'application/pdf',
  });
  const notes = new File(['notes'], 'notes.txt', { type: 'text/plain' });

  beforeEach(async () => {
    close = vi.fn();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [{ provide: DialogRef, useValue: { close } }],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(UploadAttachmentsDialog, {
      set: { providers: [] },
    });

    fixture = TestBed.createComponent(UploadAttachmentsDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function select(...files: File[]) {
    const input = element.querySelector<HTMLInputElement>('input[type=file]');
    Object.defineProperty(input, 'files', { value: files });
    input?.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  function displayName(): HTMLInputElement | null {
    return element.querySelector('#displayName');
  }

  async function enter(value: string) {
    const input = displayName() as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  function uploadButton(): HTMLButtonElement {
    return element.querySelector('button[type=submit]') as HTMLButtonElement;
  }

  it('should disable the upload without files', () => {
    expect(uploadButton().disabled).toBe(true);
    expect(displayName()).toBeNull();
  });

  it('should return the selected files', async () => {
    await select(report, notes);

    expect(element.textContent).toContain('report.pdf');
    expect(element.textContent).toContain('notes.txt');
    expect(uploadButton().disabled).toBe(false);
    expect(displayName()).toBeNull();

    await submit();

    await vi.waitFor(() =>
      expect(close).toHaveBeenCalledWith({ files: [report, notes] })
    );
  });

  it('should return the display name of a single file', async () => {
    await select(report);
    expect(displayName()?.placeholder).toBe('report.pdf');

    await enter('  Quarterly report ');
    await submit();

    await vi.waitFor(() =>
      expect(close).toHaveBeenCalledWith({
        files: [report],
        displayName: 'Quarterly report',
      })
    );
  });

  it('should omit a blank display name', async () => {
    await select(report);
    await enter('   ');
    await submit();

    await vi.waitFor(() =>
      expect(close).toHaveBeenCalledWith({ files: [report] })
    );
  });

  it('should remove a selected file', async () => {
    await select(report, notes);

    element
      .querySelector<HTMLButtonElement>('vx-file-list-item button')
      ?.click();
    await fixture.whenStable();

    expect(element.textContent).not.toContain('report.pdf');
    expect(displayName()?.placeholder).toBe('notes.txt');
  });

  it('should close without a result on cancel', () => {
    element
      .querySelector<HTMLButtonElement>('button[variant=outline]')
      ?.click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
