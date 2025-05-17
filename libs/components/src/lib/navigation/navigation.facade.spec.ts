import { TestBed } from '@angular/core/testing';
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
        let result = facade.isSidenavOpen();

        expect(result).toBe(true);

        facade.toggleSidenav();

        result = facade.isSidenavOpen();

        expect(result).toBe(false);
      } catch (err) {
        expect(err).not.toBeTruthy();
      }
    });
  });
});
