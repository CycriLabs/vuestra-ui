export interface Theme {
  readonly name: string;
  readonly displayName: string;
  readonly isDark?: boolean;
  readonly isDefault?: boolean;
}

export const THEMES: Theme[] = [
  {
    name: 'deeppurple-amber',
    displayName: 'Deep Purple & Amber',
    isDefault: true,
    isDark: false,
  },
  {
    name: 'indigo-pink',
    displayName: 'Indigo & Pink',
    isDark: false,
  },
  {
    name: 'pink-bluegrey',
    displayName: 'Pink & Blue-grey',
    isDark: true,
  },
  {
    name: 'purple-green',
    displayName: 'Purple & Green',
    isDark: true,
  },
];
