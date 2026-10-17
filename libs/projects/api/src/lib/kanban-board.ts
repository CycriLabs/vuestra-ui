import { IssueDto } from './issue';
import { BaseDto } from './workflows-api';

export interface KanbanBoardSwimlaneDto extends BaseDto {
  id: string;
  name: string;
  /**
   * Filter string that determines which issues appear in this swimlane:
   * whitespace separated `key:value[,value...]` terms with the keys `assignee`,
   * `type` and `priority`, e.g. "assignee:jdoe priority:HIGH,URGENT type:BUG".
   * An issue matches if it has one of the values of every term.
   */
  filterString: string;
  /**
   * Display order of the swimlane on the board.
   */
  position?: number | null;
}

/** Settings of a board column, i.e. of a workflow state. */
export interface KanbanBoardColumnSettingDto {
  stateId: string;
  /**
   * Maximum number of issues the column should hold. Informational only: moves
   * exceeding it are not rejected. Without one, the column has no limit.
   */
  wipLimit?: number | null;
}

export interface KanbanBoardDto extends BaseDto {
  id: string;
  name: string;
  description?: string | null;
  workflowId: string;
  projectId: string;
  /**
   * Filter string limiting which of the project's issues appear on the board at
   * all, using the syntax of swimlane filter strings. Swimlanes then group the
   * remaining issues. If null, all issues of the project appear on the board.
   */
  filterString?: string | null;
  /**
   * Workflow state IDs shown as columns. If null or empty, all states are shown.
   */
  visibleStateIds?: string[] | null;
  /**
   * Settings of the columns, such as WIP limits. Columns without settings have
   * no WIP limit.
   */
  columnSettings?: KanbanBoardColumnSettingDto[] | null;
  swimlanes?: KanbanBoardSwimlaneDto[] | null;
}

export interface CreateKanbanBoardSwimlaneDto {
  name: string;
  filterString: string;
  position?: number | null;
}

export interface CreateKanbanBoardDto {
  name: string;
  description?: string | null;
  workflowId: string;
  /**
   * Filter string limiting which issues appear on the board; if null or blank,
   * all issues of the project appear.
   */
  filterString?: string | null;
  visibleStateIds?: string[] | null;
  columnSettings?: KanbanBoardColumnSettingDto[] | null;
  swimlanes?: CreateKanbanBoardSwimlaneDto[] | null;
}

export interface UpdateKanbanBoardSwimlaneDto {
  /**
   * ID of an existing swimlane to update. If omitted, a new swimlane is created.
   */
  id?: string | null;
  name?: string | null;
  filterString?: string | null;
  position?: number | null;
}

export interface UpdateKanbanBoardDto {
  name?: string | null;
  description?: string | null;
  /**
   * Filter string limiting which issues appear on the board. If null, the
   * filter is kept; if blank, it is removed and all issues of the project appear.
   */
  filterString?: string | null;
  visibleStateIds?: string[] | null;
  /**
   * Replaces the existing column settings; if null, they are kept.
   */
  columnSettings?: KanbanBoardColumnSettingDto[] | null;
  /**
   * Replaces the existing swimlanes: entries with an id are updated, entries
   * without an id are created and swimlanes missing from the list are deleted.
   */
  swimlanes?: UpdateKanbanBoardSwimlaneDto[] | null;
}

/** Issues of one swimlane in one workflow state, i.e. one cell of a board. */
export interface KanbanBoardStateIssuesDto {
  workflowStateId: string;
  issues: IssueDto[];
}

/** Issues of one swimlane of a board, grouped by workflow state. */
export interface KanbanBoardSwimlaneIssuesDto {
  /** `null` for the default swimlane of the issues matching no filter. */
  swimlaneId: string | null;
  /** `null` for the default swimlane. */
  name: string | null;
  /** The visible workflow states of the board in workflow order. */
  states: KanbanBoardStateIssuesDto[];
}

/** Issues shown on a board, grouped by swimlane and workflow state. */
export interface KanbanBoardIssuesDto {
  /**
   * The swimlanes in position order followed by the default swimlane. An issue
   * appears in the first swimlane whose filter it matches only.
   */
  swimlanes: KanbanBoardSwimlaneIssuesDto[];
}
