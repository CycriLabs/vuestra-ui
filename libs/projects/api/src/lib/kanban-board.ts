import { BaseDto } from './workflows-api';

export interface KanbanBoardSwimlaneDto extends BaseDto {
  id: string;
  name: string;
  /**
   * Filter string that determines which issues appear in this swimlane,
   * e.g. "assignee:john", "priority:HIGH", "type:BUG".
   */
  filterString: string;
  /**
   * Display order of the swimlane on the board.
   */
  position?: number | null;
}

export interface KanbanBoardDto extends BaseDto {
  id: string;
  name: string;
  description?: string | null;
  workflowId: string;
  projectId: string;
  /**
   * Workflow state IDs shown as columns. If null or empty, all states are shown.
   */
  visibleStateIds?: string[] | null;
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
  visibleStateIds?: string[] | null;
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
  visibleStateIds?: string[] | null;
  /**
   * Replaces the existing swimlanes: entries with an id are updated, entries
   * without an id are created and swimlanes missing from the list are deleted.
   */
  swimlanes?: UpdateKanbanBoardSwimlaneDto[] | null;
}
