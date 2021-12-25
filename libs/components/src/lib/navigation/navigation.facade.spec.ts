import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';
import { of } from 'rxjs';
import { NavigationFacade } from './navigation.facade';
import { NavigationService } from './navigation.service';

describe('NavigationFacade', () => {
  let facade: NavigationFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: NavigationService,
          useValue: { navigationViews$: of(null), currentNodes$: of(null) },
        },
      ],
    });

    facade = TestBed.inject(NavigationFacade);
  });

  describe('toggleSidenav()', () => {
    it('should toggle the side nav', async () => {
      try {
        let result = await readFirst(facade.isSidenavOpen$);

        expect(result).toBe(true);

        facade.toggleSidenav();

        result = await readFirst(facade.isSidenavOpen$);

        expect(result).toBe(false);
      } catch (err) {
        fail(err);
      }
    });
  });

  describe('hideSidenav()', () => {
    it('should hide the side nav', async () => {
      try {
        let result = await readFirst(facade.isSidenavOpen$);

        expect(result).toBe(true);

        facade.hideSidenav();

        result = await readFirst(facade.isSidenavOpen$);

        expect(result).toBe(false);
      } catch (err) {
        fail(err);
      }
    });
  });
});
