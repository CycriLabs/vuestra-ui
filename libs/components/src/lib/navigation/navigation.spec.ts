import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { LocationService } from './location.service';
import { NavigationData } from './models';
import { NavigationFacade } from './navigation.facade';
import { NavigationClient, provideNavigation } from './providers';

@Component({ template: '' })
class Page {}

const DATA: NavigationData = {
  SideNav: [
    {
      title: 'Projects',
      url: 'projects',
      children: [{ title: 'Milestones', url: 'projects/milestones' }],
    },
    { title: 'Persons', url: 'persons' },
  ],
};

class StaticNavigationClient implements NavigationClient {
  fetchNavigationData() {
    return of(structuredClone(DATA));
  }
}

describe('Navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Page }]),
        provideNavigation({ client: StaticNavigationClient }),
      ],
    });
  });

  it('knows the URL of a navigation that ended before it was created', async () => {
    await TestBed.inject(Router).navigateByUrl('/projects/milestones?tab=1');

    const location = TestBed.inject(LocationService);

    expect(location.currentPath()).toBe('projects/milestones');
  });

  it('finds the current node and its ancestors in the side navigation', async () => {
    await TestBed.inject(Router).navigateByUrl('/projects/milestones/42');

    const facade = TestBed.inject(NavigationFacade);

    expect(facade.loading()).toBe(false);
    expect(facade.currentSideNavNode().nodes.map(node => node.title)).toEqual([
      'Milestones',
      'Projects',
    ]);
  });
});
