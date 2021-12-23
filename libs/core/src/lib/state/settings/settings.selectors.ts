import { createSelector } from '@ngrx/store';
import {
  selectAutoNightMode,
  selectHour,
  selectNightTheme,
  selectTheme,
} from './settings.reducer';

export const selectIsNightHour = createSelector(
  selectAutoNightMode,
  selectHour,
  (autoNightMode, hour) => autoNightMode && (hour >= 21 || hour <= 7)
);

export const selectEffectiveTheme = createSelector(
  selectTheme,
  selectNightTheme,
  selectIsNightHour,
  (theme, nightTheme, isNightHour) => (isNightHour ? nightTheme : theme)
);
