import { inject } from '@angular/core';
import {
  COMMAND_MODE,
  CommandItem,
  CommandMode,
  CommandQuery,
} from '@vuestra/components/command-bar';
import { QueryClient } from '@vuestra/core/http';
import { OrganizationDto } from '@vuestra/persons/api';
import {
  EmployeesApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { firstValueFrom } from 'rxjs';
import {
  combineSearches,
  ENTITY_SEARCH_DEBOUNCE_MS,
  ENTITY_SEARCH_LIMIT,
} from './search-mode';

/** How long the list of organizations is reused between searches. */
const ORGANIZATIONS_STALE_TIME_MS = 60_000;

/**
 * The `@` mode: the active organizations of the current person, filtered in
 * the browser, and their employees, searched per organization.
 */
export class PeopleMode implements CommandMode {
  private readonly queryClient = inject(QueryClient);
  private readonly organizations = inject(OrganizationsRepository);
  private readonly employees = inject(EmployeesApiService);

  readonly prefix = COMMAND_MODE.people;
  readonly label = 'commandBar.modes.people.label';
  readonly description = 'commandBar.modes.people.description';
  readonly placeholder = 'commandBar.modes.people.placeholder';
  readonly icon = 'group';
  readonly minLength = 2;
  readonly debounceMs = ENTITY_SEARCH_DEBOUNCE_MS;

  async search({ query }: CommandQuery): Promise<CommandItem[]> {
    const organizations = await this.queryClient.fetchQuery({
      ...this.organizations.organizations('ACTIVE'),
      staleTime: ORGANIZATIONS_STALE_TIME_MS,
    });
    const text = query.toLowerCase();
    const matching = organizations
      .filter(organization => organization.name.toLowerCase().includes(text))
      .slice(0, ENTITY_SEARCH_LIMIT)
      .map(organization => this.organizationItem(organization));

    const people = await combineSearches(
      organizations.map(organization =>
        this.searchEmployees(organization, query)
      )
    );
    return [...matching, ...uniquePeople(people).slice(0, ENTITY_SEARCH_LIMIT)];
  }

  private organizationItem(organization: OrganizationDto): CommandItem {
    return {
      id: `organization:${organization.id}`,
      title: organization.name,
      group: 'commandBar.groups.organizations',
      icon: 'corporate_fare',
      url: `/organizations/${organization.id}`,
    };
  }

  private async searchEmployees(
    organization: OrganizationDto,
    query: string
  ): Promise<CommandItem[]> {
    const { data } = await firstValueFrom(
      this.employees.list(organization.id, {
        search: query,
        $top: ENTITY_SEARCH_LIMIT,
      })
    );
    return data.map(employee => ({
      id: `person:${employee.personId}`,
      title: [employee.firstName, employee.lastName].filter(Boolean).join(' '),
      description: [employee.jobTitle, organization.name]
        .filter(Boolean)
        .join(' · '),
      group: 'commandBar.groups.people',
      icon: 'person',
      url: `/organizations/persons/${employee.personId}`,
    }));
  }
}

/** A person employed by several organizations is listed once. */
function uniquePeople(items: CommandItem[]): CommandItem[] {
  const seen = new Set<string>();
  return items.filter(item => !seen.has(item.id) && seen.add(item.id));
}
