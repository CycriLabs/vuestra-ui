export enum ThemeName {
  light = 'LIGHT',
  dark = 'DARK',
}

export interface Theme {
  readonly value: string;
  readonly name: string;
  readonly href: string;
  readonly default?: boolean;
}

export const THEMES: { [key: string]: Theme } = {
  [ThemeName.light]: {
    value: ThemeName.light,
    name: 'Light',
    href: 'themes-light.css',
    default: true,
  },
  [ThemeName.dark]: {
    value: ThemeName.dark,
    name: 'Dark',
    href: 'themes-dark.css',
  },
};
