import { WidgetConfig } from '@vuestra/dashboard/widgets';
import {
  PROJECTS_KEYS,
  ProjectsApiService,
} from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';

/**
 * The settings of the widget. They hold the slug instead of the ID, because
 * the API answers 404 for the slug of a deleted or unreadable project.
 */
export interface LastCreatedIssuesConfig extends WidgetConfig {
  projectSlug: string;
}

/** The slug of the chosen project, `null` if there is none or it is invalid. */
export function projectSlugOf(config: WidgetConfig): string | null {
  const slug = config['projectSlug'];
  return typeof slug === 'string' && slug.trim() ? slug : null;
}

/**
 * The chosen project. Unlike `ProjectsRepository.project()`, a missing one
 * does not lead to the page `/not-found`.
 */
export function chosenProjectOptions(
  service: ProjectsApiService,
  slug: string | null
) {
  return {
    queryKey: PROJECTS_KEYS.project(slug ?? ''),
    queryFn: () => lastValueFrom(service.readOne(slug ?? '')),
    enabled: !!slug,
  };
}
