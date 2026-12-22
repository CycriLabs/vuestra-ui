import { inject, Injector } from '@angular/core';
import { PermissionsService } from '@vuestra/access/data-access';
import {
  COMMAND_MODE,
  CommandItem,
  registerCommands,
} from '@vuestra/components/command-bar';
import { SettingsFacade } from '@vuestra/core/common';
import { injectEnvironmentConfig } from '@vuestra/core/environment-config';
import { translate } from '@vuestra/core/i18n';
import { AppearanceService, ColorSchemePreference } from '@vuestra/styles';

/** Languages in their own language, as language pickers show them. */
const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  de: 'Deutsch',
};

const COLOR_SCHEMES: [ColorSchemePreference, icon: string][] = [
  ['light', 'light_mode'],
  ['dark', 'dark_mode'],
  ['auto', 'brightness_auto'],
];

const GROUP = 'commandBar.groups.commands';
const CURRENT = 'commandBar.commands.current';

/**
 * Adds the commands of the app to the command bar (`>`): creating an issue,
 * switching the theme and the language. Must be called in an injection
 * context.
 */
export function registerAppCommands(): void {
  const injector = inject(Injector);
  const appearance = inject(AppearanceService);
  const settings = inject(SettingsFacade);
  const config = injectEnvironmentConfig();
  const permissions = inject(PermissionsService);

  registerCommands({
    mode: COMMAND_MODE.commands,
    group: GROUP,
    items: (): CommandItem[] => [
      ...(permissions.has('issues.create')
        ? [
            {
              id: 'command:create-issue',
              title: 'commandBar.commands.createIssue.title',
              icon: 'add_task',
              keywords: ['commandBar.commands.createIssue.keywords'],
              run: () =>
                void import('@vuestra/projects/feature-shell').then(m =>
                  m.openCreateIssueDialog(injector)
                ),
            },
          ]
        : []),
      ...COLOR_SCHEMES.map(([colorScheme, icon]) => ({
        id: `command:color-scheme:${colorScheme}`,
        title: `commandBar.commands.theme.${colorScheme}`,
        description: appearance.colorScheme() === colorScheme ? CURRENT : '',
        icon,
        keywords: ['commandBar.commands.theme.keywords'],
        run: () => appearance.setColorScheme(colorScheme),
      })),
      ...config().languages.map(language => ({
        id: `command:language:${language}`,
        title: translate('commandBar.commands.language.title', {
          name: LANGUAGE_NAMES[language] ?? language,
        }),
        description: settings.language() === language ? CURRENT : '',
        icon: 'translate',
        keywords: ['commandBar.commands.language.keywords'],
        run: () => settings.selectLanguage(language),
      })),
    ],
  });
}
