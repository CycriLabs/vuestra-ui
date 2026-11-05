import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { of } from 'rxjs';
import { NavigationData } from '../models';
import { NavigationClient, provideNavigation } from '../providers';
import { NavMenu } from './nav-menu';

@Component({ template: '' })
class Page {}

const DATA: NavigationData = {
  SideNav: [
    {
      title: 'Projects',
      url: 'projects',
      children: [{ title: 'Milestones', url: 'projects/milestones' }],
    },
    {
      title: 'Settings',
      url: null,
      children: [{ title: 'Users', url: 'settings/users' }],
    },
  ],
};

class StaticNavigationClient implements NavigationClient {
  fetchNavigationData() {
    return of(structuredClone(DATA));
  }
}

describe('NavMenu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideRouter([{ path: '**', component: Page }]),
        provideNavigation({ client: StaticNavigationClient }),
      ],
    });
  });

  async function render(url: string) {
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(NavMenu);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const item = (title: string) =>
      Array.from(element.querySelectorAll('a, button')).find(item =>
        item.textContent?.trim().startsWith(title)
      ) as HTMLElement;
    return { element, item };
  }

  it('marks only the link of the current page with aria-current', async () => {
    const { element, item } = await render('/projects/milestones');

    expect(item('Milestones').getAttribute('aria-current')).toBe('page');
    // the ancestor group is selected, but not the current page
    expect(item('Projects').classList).toContain('selected');
    expect(item('Projects').hasAttribute('aria-current')).toBe(false);
    expect(element.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('marks a group link that is the current page itself', async () => {
    const { element, item } = await render('/projects');

    expect(item('Projects').getAttribute('aria-current')).toBe('page');
    expect(element.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('marks nothing without a matching node', async () => {
    const { element } = await render('/unknown');

    expect(element.querySelectorAll('[aria-current]')).toHaveLength(0);
  });

  it('points an expand-only group to its children', async () => {
    const { element, item } = await render('/projects');

    const group = item('Settings');
    const children = element.querySelector(
      `#${group.getAttribute('aria-controls')}`
    );

    expect(group.getAttribute('aria-expanded')).toBe('false');
    expect(children?.textContent).toContain('Users');
  });
});
