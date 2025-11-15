import { createSelector } from '@ngrx/store';
import {
  selectAutoNightMode,
  selectNightTheme,
  selectTheme,
} from './settings.reducer';

export const selectIsNightHour = (hour: number) =>
  createSelector(
    selectAutoNightMode,
    autoNightMode => autoNightMode && (hour >= 21 || hour <= 7)
  );

export const selectEffectiveTheme = (isNightHour: boolean) =>
  createSelector(selectTheme, selectNightTheme, (theme, nightTheme) =>
    isNightHour ? nightTheme : theme
  );
