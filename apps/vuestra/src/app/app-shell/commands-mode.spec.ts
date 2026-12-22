import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PermissionsService } from '@vuestra/access/data-access';
import { COMMAND_MODE, CommandRegistry } from '@vuestra/components/command-bar';
import { SettingsFacade } from '@vuestra/core/common';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { AppearanceService } from '@vuestra/styles';
import { registerAppCommands } from './app-commands';
import { CommandsMode } from './commands-mode';

@Component({ template: '' })
class Shell {
  constructor() {
    registerAppCommands();
  }
}

describe('CommandsMode', () => {
  const colorScheme = signal<'light' | 'dark' | 'auto'>('dark');
  const appearance = { colorScheme, setColorScheme: vi.fn() };
  const language = signal('en');
  const settings = { language, selectLanguage: vi.fn() };
  const canCreateIssues = signal(true);

  beforeEach(() => canCreateIssues.set(true));

  function setup() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              commandBar: {
                commands: {
                  current: 'Current setting',
                  createIssue: {
                    title: 'Create issue',
                    keywords: 'new issue task',
                  },
                  theme: {
                    light: 'Theme: Light',
                    dark: 'Theme: Dark',
                    auto: 'Theme: System',
                    keywords: 'color scheme dark mode',
                  },
                  language: {
                    title: 'Language: {{name}}',
                    keywords: 'language',
                  },
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideEnvironmentConfig({
          languages: ['en', 'de'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        { provide: AppearanceService, useValue: appearance },
        { provide: SettingsFacade, useValue: settings },
        {
          provide: PermissionsService,
          useValue: { has: () => canCreateIssues() },
        },
      ],
    });
    TestBed.createComponent(Shell);
    return TestBed.runInInjectionContext(() => new CommandsMode());
  }

  it('lists all commands right away, the current settings marked', async () => {
    const mode = setup();

    const items = await mode.search({ query: '' });

    expect(mode.prefix).toBe(COMMAND_MODE.commands);
    expect(mode.minLength).toBe(0);
    expect(
      items.map(({ title, description }) => ({ title, description }))
    ).toEqual([
      {
        title: 'commandBar.commands.createIssue.title',
        description: undefined,
      },
      { title: 'commandBar.commands.theme.light', description: '' },
      {
        title: 'commandBar.commands.theme.dark',
        description: 'commandBar.commands.current',
      },
      { title: 'commandBar.commands.theme.auto', description: '' },
      {
        title: 'Language: English',
        description: 'commandBar.commands.current',
      },
      { title: 'Language: Deutsch', description: '' },
    ]);
  });

  it('finds commands by their translated title and keywords', async () => {
    const mode = setup();

    const titles = async (query: string) =>
      (await mode.search({ query })).map(item => item.id);

    expect(await titles('dark mode')).toEqual([
      'command:color-scheme:light',
      'command:color-scheme:dark',
      'command:color-scheme:auto',
    ]);
    expect(await titles('deutsch')).toEqual(['command:language:de']);
    expect(await titles('task')).toEqual(['command:create-issue']);
  });

  it('offers creating an issue only with the permission', async () => {
    const mode = setup();
    canCreateIssues.set(false);

    expect(await mode.search({ query: 'task' })).toEqual([]);
  });

  it('switches the theme and the language', async () => {
    const mode = setup();
    const run = async (id: string) =>
      (await mode.search({ query: '' })).find(item => item.id === id)?.run?.();

    await run('command:color-scheme:light');
    await run('command:language:de');

    expect(appearance.setColorScheme).toHaveBeenCalledWith('light');
    expect(settings.selectLanguage).toHaveBeenCalledWith('de');
  });

  it('lists the commands of the current view first', async () => {
    const mode = setup();
    TestBed.inject(CommandRegistry).register({
      mode: COMMAND_MODE.commands,
      group: 'Project Website',
      items: () => [
        { id: 'project:create-issue', title: 'Create issue in Website' },
      ],
    });

    const [first] = await mode.search({ query: 'create' });

    expect(first).toMatchObject({
      id: 'project:create-issue',
      group: 'Project Website',
    });
  });
});
