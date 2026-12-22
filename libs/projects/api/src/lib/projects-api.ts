import { Permission, PrincipalType, Visibility } from '@vuestra/access/api';
import { CollectionRequestDto } from '@vuestra/backend/api';

export type ProjectType = 'SOFTWARE' | 'MARKETING' | 'BUSINESS';

export const ProjectTypeMapping: Record<ProjectType, string> = {
  ['SOFTWARE']: 'projectType.software',
  ['MARKETING']: 'projectType.marketing',
  ['BUSINESS']: 'projectType.business',
};

export type ProjectState = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'UNKNOWN';

export const ProjectStateMapping: Record<ProjectState, string> = {
  ['ACTIVE']: 'projectState.active',
  ['INACTIVE']: 'projectState.inactive',
  ['ARCHIVED']: 'projectState.archived',
  ['UNKNOWN']: 'projectState.unknown',
};

export interface CreateBusinessIdentifierDefinitionDto {
  patternId: string;
  pattern: string;
  start?: number;
  step?: number;
  format?: string;
}

export interface CreateProjectDto {
  title: string;
  description: string | null;
  state: ProjectState;
  type: ProjectType;
  /** The owning organization; missing for the current person. */
  organizationId?: string;
  /** `PRIVATE` if missing. */
  visibility?: Visibility;
}

export interface CreateProjectPayloadDto {
  project: CreateProjectDto;
  identifierDefinition: CreateBusinessIdentifierDefinitionDto;
}

export interface ProjectRequestParamDto extends CollectionRequestDto {
  title?: string;
  /** Projects in one of the states. */
  state?: ProjectState[];
  /** Projects of one of the types. */
  type?: ProjectType[];
}

export interface ProjectDto {
  id: string;
  title: string;
  slug: string;
  description?: string;
  state: ProjectState;
  type: ProjectType;
  manager?: string;
  startDate?: string;
  dueDate?: string;
  workflowId?: string;
  /** Whether the project is planned in sprints (Scrum). */
  scrumEnabled: boolean;
  /** Missing for projects without owner. */
  ownerType?: PrincipalType | null;
  ownerId?: string | null;
  visibility?: Visibility | null;
  /**
   * What the current user may do; missing where the project is part of another
   * entity, e.g. an issue.
   */
  myPermission?: Permission | null;
  creator: string;
  created: string;
  updated: string;
}

export interface UpdateProjectDto {
  title?: string;
  description?: string;
  state?: ProjectState;
  type?: ProjectType;
  manager?: string;
  startDate?: string;
  dueDate?: string;
  workflowId?: string;
  scrumEnabled?: boolean;
}

export class ProjectsApi {
  static readonly QUERY_PROJECTS = '{api}/business/query/projects';
  static readonly QUERY_PROJECT = '{api}/business/query/projects/{slug}';
  static readonly QUERY_ASSIGNEES =
    '{api}/business/query/projects/{slug}/assignees';
  static readonly QUERY_ACCESS = '{api}/business/query/projects/{slug}/access';

  static readonly CMD_CREATE = '{api}/business/command/projects';
  static readonly CMD_UPDATE = '{api}/business/command/projects/{slug}';
  static readonly CMD_DELETE = '{api}/business/command/projects/{slug}';
  static readonly CMD_ACCESS = '{api}/business/command/projects/{slug}/access';
  static readonly CMD_ACCESS_OWNER =
    '{api}/business/command/projects/{slug}/access/owner';
}
