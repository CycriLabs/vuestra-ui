import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccessDto, PrincipalDto } from '@vuestra/access/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { UsersRepository } from '@vuestra/users/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { PrincipalLabel } from './principal-label';
import { PrincipalPicker } from './principal-picker';
import { ShareDialog } from './share-dialog';
import { VisibilitySelect } from './visibility-select';

const person = (id: string): PrincipalDto => ({
  type: 'PERSON',
  id,
  name: id,
  unknown: false,
});
const ACCESS: AccessDto = {
  owner: person('Alice'),
  visibility: 'PRIVATE',
  entries: [
    { principal: person('Bob'), permission: 'READ' },
    {
      principal: { type: 'ORGANIZATION', id: 'gone', unknown: true },
      permission: 'WRITE',
    },
  ],
  myPermission: 'MANAGE',
};

@Component({
  selector: 'principal-picker',
  template: '',
})
class PickerStub {
  readonly id = input<string>();
  readonly placeholder = input<string>();
  readonly extra = input<PrincipalDto | null>();
  readonly exclude = input<readonly PrincipalDto[]>();
  readonly picked = output<PrincipalDto>();
}

describe('ShareDialog', () => {
  let fixture: ComponentFixture<ShareDialog>;
  let element: HTMLElement;
  const close = vi.fn();
  const adapter = {
    queryKey: ['access'],
    read: vi.fn(),
    update: vi.fn(),
    transferOwnership: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    adapter.read.mockReturnValue(of(ACCESS));
    adapter.update.mockReturnValue(of(ACCESS));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { access: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { name: 'Website', adapter } },
        {
          provide: UsersRepository,
          useValue: {
            user: () => ({
              queryKey: ['me'],
              queryFn: () => ({ id: 'Alice', firstName: 'Alice' }),
            }),
          },
        },
      ],
    });
    // the i18n scopes require the environment config
    TestBed.overrideComponent(PrincipalLabel, { set: { providers: [] } });
    TestBed.overrideComponent(VisibilitySelect, { set: { providers: [] } });
    TestBed.overrideComponent(ShareDialog, { set: { providers: [] } });
    TestBed.overrideComponent(ShareDialog, {
      remove: { imports: [PrincipalPicker] },
      add: { imports: [PickerStub] },
    });
    fixture = TestBed.createComponent(ShareDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settleFixture(fixture);
  });

  function button(name: string): HTMLButtonElement {
    const found = Array.from(element.querySelectorAll('button')).find(
      b =>
        b.getAttribute('aria-label') === name ||
        b.textContent?.trim().endsWith(name)
    );
    if (!found) {
      throw new Error(`No button "${name}"`);
    }
    return found;
  }

  async function click(name: string) {
    button(name).click();
    await settleFixture(fixture);
  }

  async function pick(id: string, principal: PrincipalDto) {
    const picker = fixture.debugElement.query(
      d =>
        d.componentInstance instanceof PickerStub &&
        d.componentInstance.id() === id
    );
    picker.componentInstance.picked.emit(principal);
    await settleFixture(fixture);
  }

  it('should show owner and entries, also of deleted principals', () => {
    expect(element.textContent).toContain('Alice');
    expect(element.textContent).toContain('Bob');
    expect(element.textContent).toContain('Unknown organization');
    expect(button('Save').disabled).toBe(true);
  });

  it('should save added and removed entries', async () => {
    await pick('share-add', person('Carol'));
    await click('Remove Unknown organization');
    await click('Save');

    expect(adapter.transferOwnership).not.toHaveBeenCalled();
    expect(adapter.update).toHaveBeenCalledWith({
      visibility: 'PRIVATE',
      entries: [
        { principalType: 'PERSON', principalId: 'Bob', permission: 'READ' },
        { principalType: 'PERSON', principalId: 'Carol', permission: 'READ' },
      ],
    });
    expect(close).toHaveBeenCalledWith(ACCESS);
  });

  it('should only transfer the ownership if nothing else changed', async () => {
    const transferred: AccessDto = {
      ...ACCESS,
      owner: person('Carol'),
      entries: [
        ...ACCESS.entries,
        { principal: person('Alice'), permission: 'MANAGE' },
      ],
    };
    adapter.transferOwnership.mockReturnValue(of(transferred));

    await click('Change');
    await pick('share-owner', person('Carol'));
    expect(element.textContent).toContain('Alice can still manage it');
    await click('Save');

    expect(adapter.transferOwnership).toHaveBeenCalledWith({
      ownerType: 'PERSON',
      ownerId: 'Carol',
    });
    expect(adapter.update).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledWith(transferred);
  });

  it('should not keep an entry for the new owner', async () => {
    adapter.transferOwnership.mockReturnValue(
      of({
        ...ACCESS,
        owner: person('Bob'),
        entries: [
          ...ACCESS.entries,
          { principal: person('Alice'), permission: 'MANAGE' },
        ],
      })
    );

    await click('Change');
    await pick('share-owner', person('Bob'));
    expect(element.querySelectorAll('[data-remove]')).toHaveLength(1);
    await click('Save');

    expect(adapter.update).toHaveBeenCalledWith({
      visibility: 'PRIVATE',
      entries: [
        {
          principalType: 'ORGANIZATION',
          principalId: 'gone',
          permission: 'WRITE',
        },
        { principalType: 'PERSON', principalId: 'Alice', permission: 'MANAGE' },
      ],
    });
  });

  it('should keep the focus in the dialog when entries are removed', async () => {
    document.body.appendChild(element);

    await click('Remove Bob');
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Remove Unknown organization'
    );
  });

  it('should not transfer twice if saving the entries failed', async () => {
    adapter.transferOwnership.mockReturnValue(
      of({
        ...ACCESS,
        owner: person('Carol'),
        entries: [
          ...ACCESS.entries,
          { principal: person('Alice'), permission: 'MANAGE' },
        ],
      })
    );
    adapter.update.mockReturnValueOnce(
      throwError(() => new ApiError('Saving failed', 500))
    );

    await click('Change');
    await pick('share-owner', person('Carol'));
    await click('Remove Bob');
    await click('Save');
    expect(close).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Saving failed');

    await click('Save');
    expect(adapter.transferOwnership).toHaveBeenCalledTimes(1);
    expect(adapter.update).toHaveBeenLastCalledWith({
      visibility: 'PRIVATE',
      entries: [
        {
          principalType: 'ORGANIZATION',
          principalId: 'gone',
          permission: 'WRITE',
        },
        { principalType: 'PERSON', principalId: 'Alice', permission: 'MANAGE' },
      ],
    });
    expect(close).toHaveBeenCalled();
  });
});
