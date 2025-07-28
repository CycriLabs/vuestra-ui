import { InlineLoader, Translation } from '@jsverse/transloco';

type Loader = (
  languages: string[],
  fileLoader: (lang: string) => Promise<Translation>
) => InlineLoader;

export const loaderFactory: Loader = (languages, fileLoader) =>
  languages.reduce((acc, lang) => {
    acc[lang] = () => fileLoader(lang);
    return acc;
  }, {} as InlineLoader);
