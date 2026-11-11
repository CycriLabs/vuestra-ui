import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiError } from '@vuestra/core/http';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AttachmentList, AttachmentListItem } from './attachment-list';

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

function attachment(id: string, mimeType = 'text/plain'): AttachmentListItem {
  return {
    id,
    displayName: `File ${id}`,
    mimeType,
    size: 2048,
    creator: 'user',
    created: '2026-10-21T12:00:00',
  };
}

describe('AttachmentList', () => {
  let fixture: ComponentFixture<AttachmentList>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(AttachmentList, { set: { providers: [] } });

    fixture = TestBed.createComponent(AttachmentList);
    await fixture.whenStable();
  });

  async function render(inputs: Record<string, unknown>) {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
  }

  function query<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  /** Opens the ⋯ menu of a row and returns its items by value. */
  async function menu(row: number): Promise<Record<string, HTMLElement>> {
    const trigger = query('li')[row].querySelector<HTMLButtonElement>(
      'button[aria-haspopup]'
    ) as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    return Object.fromEntries(
      Array.from(
        document.querySelectorAll<HTMLElement>('[vxMenuItem], [vxmenuitem]')
      ).map(item => [item.getAttribute('value'), item])
    );
  }

  it('should render a row per attachment', async () => {
    await render({
      attachments: [attachment('1', 'application/pdf'), attachment('2')],
    });

    const rows = query('li');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('File 1');
    expect(rows[0].textContent).toContain('picture_as_pdf');
    expect(rows[0].textContent).toContain('2 KB');
    expect(rows[0].textContent).toContain('Oct 21, 2026');
    expect(rows[0].querySelector('[title]')?.getAttribute('title')).toBe(
      'File 1'
    );
  });

  it('should emit the actions of an attachment', async () => {
    const item = attachment('1');
    await render({ attachments: [item] });
    const opened = vi.fn();
    const downloaded = vi.fn();
    const removed = vi.fn();
    fixture.componentInstance.open.subscribe(opened);
    fixture.componentInstance.download.subscribe(downloaded);
    fixture.componentInstance.remove.subscribe(removed);

    (await menu(0))['open'].click();
    (await menu(0))['download'].click();
    (await menu(0))['remove'].click();

    expect(opened).toHaveBeenCalledWith(item);
    expect(downloaded).toHaveBeenCalledWith(item);
    expect(removed).toHaveBeenCalledWith(item);
  });

  it('should hide the remove action', async () => {
    await render({ attachments: [attachment('1')], removable: false });

    expect(Object.keys(await menu(0))).toEqual(['open', 'download']);
  });

  it('should show skeletons while loading', async () => {
    await render({ attachments: [attachment('1')], loading: true });

    expect(query('li')).toHaveLength(0);
    expect(query('vx-skeleton').length).toBeGreaterThan(0);
  });

  it('should show the error', async () => {
    await render({ error: new ApiError('Failed to load', 500) });

    expect(query('vx-api-error-box')[0].textContent).toContain(
      'Failed to load'
    );
  });

  it('should show an empty state with an add action', async () => {
    await render({ attachments: [] });
    const added = vi.fn();
    fixture.componentInstance.add.subscribe(added);

    query<HTMLButtonElement>('vx-empty-state button')[0].click();

    expect(added).toHaveBeenCalled();
  });

  it('should show a single line without the add action', async () => {
    await render({ attachments: [], addable: false });

    expect(query('vx-empty-state')).toHaveLength(0);
    expect(query('p')[0].textContent?.trim()).toContain('no-attachments');
  });

  it('should open an attachment by its name', async () => {
    const item = attachment('1');
    await render({ attachments: [item] });
    const opened = vi.fn();
    fixture.componentInstance.open.subscribe(opened);

    query<HTMLButtonElement>('li button[title]')[0].click();

    expect(opened).toHaveBeenCalledWith(item);
  });
});
