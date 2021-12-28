import { NavigationState, selectShowSidenav } from './navigation.reducer';

describe('Navigation Selectors', () => {
  let storeState: { navigation: NavigationState };

  beforeEach(() => {
    storeState = {
      navigation: {
        showSidenav: true,
      },
    };
  });

  describe('Navigation Selectors', () => {
    it('isShowSidenav() should return side navigation state', () => {
      const result = selectShowSidenav(storeState);

      expect(result).toBe(true);
    });
  });
});
