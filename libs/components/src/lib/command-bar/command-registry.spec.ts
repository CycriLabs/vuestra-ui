import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CommandRegistry,
  filterCommands,
  registerCommands,
} from './command-registry';
import { CommandItem } from './models';

const title = signal('Issues');

@Component({ template: '' })
class ProjectView {
  constructor() {
    registerCommands({
      group: 'Project',
      items: () => [{ id: 'issues', title: title(), url: '/issues' }],
    });
  }
}

describe('CommandRegistry', () => {
  it('lists the entries of a mode, those registered last first', () => {
    const registry = TestBed.inject(CommandRegistry);
    registry.register({
      mode: '>',
      group: 'Commands',
      items: () => [{ id: 'theme', title: 'Theme' }],
    });
    registry.register({
      mode: '>',
      group: 'Project',
      items: () => [
        { id: 'create', title: 'Create issue' },
        { id: 'own', title: 'Own group', group: 'Other' },
      ],
    });
    registry.register({ items: () => [{ id: 'page', title: 'Page' }] });

    expect(registry.items('>').map(({ id, group }) => ({ id, group }))).toEqual(
      [
        { id: 'create', group: 'Project' },
        { id: 'own', group: 'Other' },
        { id: 'theme', group: 'Commands' },
      ]
    );
    expect(registry.items().map(item => item.id)).toEqual(['page']);
  });

  it('removes the entries of a view when it is destroyed', () => {
    const registry = TestBed.inject(CommandRegistry);
    const fixture = TestBed.createComponent(ProjectView);

    expect(registry.items().map(item => item.title)).toEqual(['Issues']);
    title.set('Tickets');
    expect(registry.items().map(item => item.title)).toEqual(['Tickets']);

    fixture.destroy();
    expect(registry.items()).toEqual([]);
  });
});

describe('filterCommands', () => {
  const items: CommandItem[] = [
    { id: 'dark', title: 'theme.dark', keywords: ['dark mode'] },
    { id: 'issue', title: 'Create issue', description: 'In a project' },
  ];
  const translate = (key: string) => (key === 'theme.dark' ? 'Dark' : key);

  it('matches the translated title, the description and the keywords', () => {
    const ids = (query: string) =>
      filterCommands(items, query, translate).map(item => item.id);

    expect(ids('DARK')).toEqual(['dark']);
    expect(ids('mode')).toEqual(['dark']);
    expect(ids('project')).toEqual(['issue']);
    expect(ids('  ')).toEqual(['dark', 'issue']);
    expect(ids('nothing')).toEqual([]);
  });
});
