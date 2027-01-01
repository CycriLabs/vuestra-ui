import { TestBed } from '@angular/core/testing';
import { PersonAvatar, PersonAvatarModel } from './person-avatar';

const ALICE = { firstName: 'Alice', lastName: 'Example' };
const EMAIL = 'alice@example.test';

describe('PersonAvatar', () => {
  async function create(
    person: PersonAvatarModel,
    input: 'showInfo' | 'showName'
  ) {
    const fixture = TestBed.createComponent(PersonAvatar);
    fixture.componentRef.setInput('person', person);
    fixture.componentRef.setInput(input, true);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  /** The lines next to the avatar. */
  function lines(element: HTMLElement) {
    return Array.from(element.querySelectorAll('.truncate')).map(line =>
      line.textContent?.trim()
    );
  }

  it('shows the name and the email', async () => {
    const element = await create({ ...ALICE, email: EMAIL }, 'showInfo');

    expect(lines(element)).toEqual(['Alice Example', EMAIL]);
  });

  it('shows only the name of a person without an email', async () => {
    const element = await create(ALICE, 'showInfo');

    expect(lines(element)).toEqual(['Alice Example']);
  });

  it('has the email as tooltip of the name, if there is one', async () => {
    const described = (element: HTMLElement) =>
      element
        .querySelector('.vx-tooltip-trigger')
        ?.getAttribute('aria-describedby') ?? null;

    expect(
      described(await create({ ...ALICE, email: EMAIL }, 'showName'))
    ).not.toBeNull();
    expect(described(await create(ALICE, 'showName'))).toBeNull();
  });
});
