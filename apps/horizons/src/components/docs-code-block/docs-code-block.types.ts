/**
 * The languages of the docs. `ts` and `html` use the Angular grammars, so
 * inline templates, control flow and bindings are highlighted, too.
 */
export type DocsCodeLanguage = 'ts' | 'html' | 'css' | 'json' | 'bash' | 'text';

/** The themes that can be loaded; add an import to `THEMES` for more. */
export type DocsCodeThemeName = 'github-light' | 'github-dark';

export interface DocsCodeTheme {
  light: DocsCodeThemeName;
  /** Applied under the `.dark` class; the light theme by default. */
  dark?: DocsCodeThemeName;
}

export interface HighlightCodeOptions {
  code: string;
  language: DocsCodeLanguage;
  theme?: DocsCodeTheme;
}
