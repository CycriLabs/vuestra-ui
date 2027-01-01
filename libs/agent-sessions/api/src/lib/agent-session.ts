import { Permission, PrincipalType, Visibility } from '@vuestra/access/api';
import { CollectionRequestDto } from '@vuestra/backend/api';

export const AGENT_SESSION_STATUSES = [
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
] as const;

export type AgentSessionStatus = (typeof AGENT_SESSION_STATUSES)[number];

export type AgentSessionLinkType =
  | 'GITHUB_ISSUE'
  | 'GITHUB_PULL_REQUEST'
  | 'VUESTRA_ISSUE';

/** A link from a session to the work it belongs to. */
export interface AgentSessionLinkDto {
  type: AgentSessionLinkType;
  /** URL of the GitHub issue or pull request; missing for a Vuestra issue. */
  url?: string | null;
  /** ID of the Vuestra issue; missing for GitHub links. */
  issueId?: string | null;
}

/** The tokens a session used; each number is optional. */
export interface TokenUsageDto {
  input?: number | null;
  output?: number | null;
  cacheRead?: number | null;
  cacheWrite?: number | null;
}

/** A session of an AI agent; the backend leaves out missing values. */
export interface AgentSessionDto {
  id: string;
  /** ID of the session in the tool. */
  externalId: string;
  tool: string;
  toolVersion?: string | null;
  agentRole?: string | null;
  title: string;
  /** Missing if the user may not read the project. */
  projectSlug?: string | null;
  repository?: string | null;
  branch?: string | null;
  startTime: string;
  /** Missing while the session is running. */
  endTime?: string | null;
  model?: string | null;
  tokenUsage?: TokenUsageDto | null;
  status: AgentSessionStatus;
  /** Markdown written by the agent, so its content is not trusted. */
  handoffSummary?: string | null;
  parentExternalId?: string | null;
  /**
   * ID of the parent session, if it is stored and the user may read it. Only
   * in the details, not in the list.
   */
  parentId?: string | null;
  links: AgentSessionLinkDto[];
  ownerType: PrincipalType;
  ownerId: string;
  visibility: Visibility;
  /** What the current user may do with the session. */
  myPermission?: Permission | null;
}

/**
 * A file of a session, usually a transcript. Size and hash belong to the
 * uploaded bytes, which may be compressed.
 */
export interface AgentSessionFileDto {
  id: string;
  /** Relative path with `/`, unique within the session. */
  name: string;
  mimeType: string;
  /** Size in bytes. */
  size: number;
  sha256: string;
}

/** Criteria of the list of sessions, combined with AND. */
export interface AgentSessionsRequestParamDto extends CollectionRequestDto {
  /** Text in the title or the handoff summary. */
  search?: string;
  /** Complete name, e.g. `CycriLabs/vuestra`. */
  repository?: string;
  /** Exact name. */
  branch?: string;
  /** Sessions with one of the roles. */
  agentRole?: string[];
  /** Sessions with one of the statuses. */
  status?: AgentSessionStatus[];
  /** Sessions started at this time or later. */
  startedFrom?: string;
  /** Sessions started before this time. */
  startedTo?: string;
  /** URL of a GitHub issue or pull request, or ID of a Vuestra issue. */
  link?: string;
  /** Sessions the user has at least this permission on. */
  permission?: Permission;
  /** Child sessions of the session with this ID. */
  parentId?: string;
}
