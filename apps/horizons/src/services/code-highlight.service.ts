import { inject, Service } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  createHighlighterCore,
  type HighlighterCore,
  type LanguageRegistration,
  type ThemeRegistration,
} from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type {
  DocsCodeLanguage,
  DocsCodeTheme,
  DocsCodeThemeName,
  HighlightCodeOptions,
} from '../components/docs-code-block/docs-code-block.types';

type Loader<T> = () => Promise<{ default: T }>;

const DEFAULT_THEME: DocsCodeTheme = {
  light: 'github-light',
  dark: 'github-dark',
};

// one lazy chunk per grammar and theme; `text` needs no grammar
const LANGUAGES: Record<
  Exclude<DocsCodeLanguage, 'text'>,
  { name: string; load: Loader<LanguageRegistration[]> }
> = {
  ts: {
    name: 'angular-ts',
    load: () => import('shiki/langs/angular-ts.mjs'),
  },
  html: {
    name: 'angular-html',
    load: () => import('shiki/langs/angular-html.mjs'),
  },
  css: { name: 'css', load: () => import('shiki/langs/css.mjs') },
  json: { name: 'json', load: () => import('shiki/langs/json.mjs') },
  bash: { name: 'bash', load: () => import('shiki/langs/bash.mjs') },
};

const THEMES: Record<DocsCodeThemeName, Loader<ThemeRegistration>> = {
  'github-light': () => import('shiki/themes/github-light.mjs'),
  'github-dark': () => import('shiki/themes/github-dark.mjs'),
};

/**
 * Highlights code of the docs with Shiki, with the JavaScript regex engine
 * instead of WASM. The grammars and the themes are loaded lazily; import this
 * service with `injectAsync()` to keep Shiki itself out of the initial bundle.
 *
 * Only for code written for the docs: the HTML bypasses the sanitizer.
 */
@Service()
export class CodeHighlightService {
  private readonly sanitizer = inject(DomSanitizer);

  private readonly cache = new Map<string, Promise<SafeHtml>>();
  private highlighter?: Promise<HighlighterCore>;

  highlight(options: HighlightCodeOptions): Promise<SafeHtml> {
    const code = options.code.trimEnd();
    const theme = options.theme ?? DEFAULT_THEME;
    const key = JSON.stringify([code, options.language, theme]);

    let html = this.cache.get(key);
    if (!html) {
      html = this.render(code, options.language, theme);
      // a failed load can be retried
      html.catch(() => this.cache.delete(key));
      this.cache.set(key, html);
    }
    return html;
  }

  private async render(
    code: string,
    language: DocsCodeLanguage,
    theme: DocsCodeTheme
  ): Promise<SafeHtml> {
    const highlighter = await this.loadHighlighter();
    const lang = await this.loadLanguage(highlighter, language);
    const light = await this.loadTheme(highlighter, theme.light);
    const dark = await this.loadTheme(highlighter, theme.dark ?? theme.light);

    const html = highlighter.codeToHtml(code, {
      lang,
      themes: { light, dark },
      // only CSS variables, see the `.shiki` rules in styles.css
      defaultColor: false,
    });
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private loadHighlighter(): Promise<HighlighterCore> {
    this.highlighter ??= createHighlighterCore({
      engine: createJavaScriptRegexEngine(),
    });
    return this.highlighter;
  }

  private async loadLanguage(
    highlighter: HighlighterCore,
    language: DocsCodeLanguage
  ): Promise<string> {
    if (language === 'text') {
      return 'text';
    }
    const { name, load } = LANGUAGES[language];
    if (!highlighter.getLoadedLanguages().includes(name)) {
      await highlighter.loadLanguage((await load()).default);
    }
    return name;
  }

  private async loadTheme(
    highlighter: HighlighterCore,
    name: DocsCodeThemeName
  ): Promise<string> {
    if (!highlighter.getLoadedThemes().includes(name)) {
      await highlighter.loadTheme((await THEMES[name]()).default);
    }
    return name;
  }
}
