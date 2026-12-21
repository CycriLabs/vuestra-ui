import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { COMMAND_MODE, CommandRegistry } from '@vuestra/components/command-bar';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { ProjectDto } from '@vuestra/projects/api';
import en from '../../i18n/en.json';
import { registerProjectCommands } from './project-commands';

const project = signal<ProjectDto | undefined>(undefined);
const createIssue = vi.fn();

@Component({ template: '' })
class ProjectView {
  constructor() {
    registerProjectCommands(project, createIssue);
  }
}

describe('registerProjectCommands', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { projects: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(ProjectView);
    return { fixture, registry: TestBed.inject(CommandRegistry) };
  }

  const website = {
    id: 'p1',
    slug: 'website',
    title: 'Website',
    scrumEnabled: false,
  } as ProjectDto;

  it('adds the tabs of the project once it is loaded', () => {
    const { registry } = setup();
    expect(registry.items()).toEqual([]);

    project.set(website);

    expect(registry.items().map(item => item.url)).toEqual([
      '/projects/website/details',
      '/projects/website/issues',
      '/projects/website/boards',
      '/projects/website/milestones',
      '/projects/website/workflow',
    ]);
    expect(registry.items()[0].group).toBe('Project Website');

    project.set({ ...website, scrumEnabled: true });
    expect(registry.items().map(item => item.url)).toContain(
      '/projects/website/sprint'
    );
  });

  it('offers creating an issue in the project', () => {
    const { registry } = setup();
    project.set(website);

    const [command] = registry.items(COMMAND_MODE.commands);
    command.run?.();

    expect(command.title).toBe('Create issue in Website');
    expect(createIssue).toHaveBeenCalledWith(website);
  });

  it('removes the entries when the project is left', () => {
    const { fixture, registry } = setup();
    project.set(website);

    fixture.destroy();

    expect(registry.items()).toEqual([]);
    expect(registry.items(COMMAND_MODE.commands)).toEqual([]);
  });
});
