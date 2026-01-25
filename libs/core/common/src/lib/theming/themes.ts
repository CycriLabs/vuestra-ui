export interface Theme {
  readonly name: string;
  readonly displayName: string;
  readonly isDefault?: boolean;
}

export const THEMES: Theme[] = [
  {
    name: 'azure-blue',
    displayName: 'Azure & Blue',
  },
  {
    name: 'cyan-orange',
    displayName: 'Cyan & Orange',
  },
  {
    name: 'magenta-violet',
    displayName: 'Magenta & Violet',
  },
  {
    name: 'rose-red',
    displayName: 'Rose & Red',
    isDefault: true,
  },
];
