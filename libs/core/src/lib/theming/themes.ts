export interface Theme {
  readonly name: string;
  readonly displayName: string;
  readonly isDark?: boolean;
  readonly isDefault?: boolean;
}

export const THEMES: Theme[] = [
  {
    name: 'azure-blue',
    displayName: 'Azure & Blue',
    isDefault: true,
    isDark: false,
  },
  {
    name: 'cyan-orange',
    displayName: 'Cyan & Orange',
    isDark: true,
  },
  {
    name: 'magenta-violet',
    displayName: 'Magenta & Violet',
    isDark: true,
  },
  {
    name: 'rose-red',
    displayName: 'Rose & Red',
    isDark: false,
  },
];
