import {
  applyEach,
  disabled,
  min,
  required,
  schema,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import {
  CreateKanbanBoardDto,
  KanbanBoardColumnSettingDto,
  KanbanBoardDto,
  UpdateKanbanBoardDto,
  WorkflowStateDto,
} from '@vuestra/projects/api';

export interface KanbanBoardSwimlaneSettings {
  /** ID of an existing swimlane; new swimlanes have none. */
  id?: string;
  name: string;
  /** Selects the issues of the swimlane; its syntax is not checked here. */
  filterString: string;
  /** Order of the swimlane on the board, starting at 0. */
  position: number;
}

/** Settings of a Kanban board as edited by the settings dialog. */
export interface KanbanBoardSettings {
  name: string;
  description: string;
  /**
   * Limits the issues shown on the board, which the swimlanes then group; empty
   * if all issues are shown. Its syntax is not checked here.
   */
  filterString: string;
  /**
   * IDs of the workflow states shown as columns, in workflow order. Empty if
   * all states are shown, so states added to the workflow later show up too.
   */
  visibleStateIds: string[];
  swimlanes: KanbanBoardSwimlaneSettings[];
  /** WIP limit per column by workflow state ID; only limited columns. */
  wipLimits: Record<string, number>;
}

/** A workflow state as a column of the board. */
export interface ColumnModel {
  stateId: string;
  name: string;
  color: string;
  visible: boolean;
  wipLimit: number | null;
}

export interface SwimlaneModel {
  id: string | null;
  name: string;
  filterString: string;
}

export interface KanbanBoardSettingsModel {
  name: string;
  description: string;
  filterString: string;
  columns: ColumnModel[];
  swimlanes: SwimlaneModel[];
}

export function newSwimlane(): SwimlaneModel {
  return { id: null, name: '', filterString: '' };
}

/** Workflow states in the order of the board's columns. */
export function sortStates(states: WorkflowStateDto[]): WorkflowStateDto[] {
  return [...states].sort(
    (a, b) =>
      (a.position ?? Number.MAX_SAFE_INTEGER) -
      (b.position ?? Number.MAX_SAFE_INTEGER)
  );
}

/**
 * @param states workflow states of the project, i.e. the possible columns
 * @param board board to edit; a new board shows all states
 */
export function toSettingsModel(
  states: WorkflowStateDto[],
  board?: KanbanBoardSettings | null
): KanbanBoardSettingsModel {
  const visibleStateIds = board?.visibleStateIds ?? [];
  return {
    name: board?.name ?? '',
    description: board?.description ?? '',
    filterString: board?.filterString ?? '',
    columns: sortStates(states).map(state => ({
      stateId: state.id,
      name: state.name,
      color: state.color ?? '',
      visible: !visibleStateIds.length || visibleStateIds.includes(state.id),
      wipLimit: board?.wipLimits[state.id] ?? null,
    })),
    swimlanes: [...(board?.swimlanes ?? [])]
      .sort((a, b) => a.position - b.position)
      .map(swimlane => ({
        id: swimlane.id ?? null,
        name: swimlane.name,
        filterString: swimlane.filterString,
      })),
  };
}

/**
 * Builds the edited board. Hidden columns keep no WIP limit, and swimlanes
 * are positioned in the order they are listed.
 */
export function toSettings(
  model: KanbanBoardSettingsModel
): KanbanBoardSettings {
  const visible = model.columns.filter(column => column.visible);
  return {
    name: model.name.trim(),
    description: model.description.trim(),
    filterString: model.filterString.trim(),
    visibleStateIds:
      visible.length === model.columns.length
        ? []
        : visible.map(column => column.stateId),
    swimlanes: model.swimlanes.map((swimlane, position) => ({
      ...(swimlane.id ? { id: swimlane.id } : {}),
      name: swimlane.name.trim(),
      filterString: swimlane.filterString.trim(),
      position,
    })),
    wipLimits: Object.fromEntries(
      visible
        .filter(column => column.wipLimit !== null)
        .map(column => [column.stateId, column.wipLimit as number])
    ),
  };
}

/** Settings of a saved board, to be edited by the settings dialog. */
export function toBoardSettings(board: KanbanBoardDto): KanbanBoardSettings {
  return {
    name: board.name,
    description: board.description ?? '',
    filterString: board.filterString ?? '',
    visibleStateIds: board.visibleStateIds ?? [],
    swimlanes: [...(board.swimlanes ?? [])]
      .sort(
        (a, b) =>
          (a.position ?? Number.MAX_SAFE_INTEGER) -
          (b.position ?? Number.MAX_SAFE_INTEGER)
      )
      .map((swimlane, position) => ({
        id: swimlane.id,
        name: swimlane.name,
        filterString: swimlane.filterString,
        position,
      })),
    wipLimits: Object.fromEntries(
      (board.columnSettings ?? [])
        .filter(setting => setting.wipLimit != null)
        .map(setting => [setting.stateId, setting.wipLimit as number])
    ),
  };
}

/** Board to create from the settings, using the workflow of the project. */
export function toCreateBoard(
  settings: KanbanBoardSettings,
  workflowId: string
): CreateKanbanBoardDto {
  return {
    name: settings.name,
    description: settings.description,
    workflowId,
    filterString: settings.filterString,
    visibleStateIds: settings.visibleStateIds,
    columnSettings: toColumnSettings(settings),
    swimlanes: settings.swimlanes.map(({ name, filterString, position }) => ({
      name,
      filterString,
      position,
    })),
  };
}

/**
 * Update replacing all settings of a board: swimlanes and column settings
 * missing from the settings are removed, and an empty filter string removes
 * the filter of the board.
 */
export function toUpdateBoard(
  settings: KanbanBoardSettings
): UpdateKanbanBoardDto {
  return {
    name: settings.name,
    description: settings.description,
    filterString: settings.filterString,
    visibleStateIds: settings.visibleStateIds,
    columnSettings: toColumnSettings(settings),
    swimlanes: settings.swimlanes.map(swimlane => ({
      id: swimlane.id ?? null,
      name: swimlane.name,
      filterString: swimlane.filterString,
      position: swimlane.position,
    })),
  };
}

function toColumnSettings(
  settings: KanbanBoardSettings
): KanbanBoardColumnSettingDto[] {
  return Object.entries(settings.wipLimits).map(([stateId, wipLimit]) => ({
    stateId,
    wipLimit,
  }));
}

/** Requires a text that is not blank, as it is saved trimmed. */
function requiredText(path: SchemaPath<string>) {
  required(path);
  validate(path, ({ value }) =>
    value() && !value().trim() ? { kind: 'required' } : undefined
  );
}

/**
 * @param messages messages of the errors that have no generic message
 */
export function settingsSchema(messages: {
  noVisibleColumn: () => string;
  wholeNumber: () => string;
}) {
  return schema<KanbanBoardSettingsModel>(schemaPath => {
    requiredText(schemaPath.name);
    validate(schemaPath.columns, ({ value }) =>
      value().some(column => column.visible)
        ? undefined
        : { kind: 'noVisibleColumn', message: messages.noVisibleColumn() }
    );
    applyEach(schemaPath.columns, column => {
      disabled(column.wipLimit, ({ valueOf }) => !valueOf(column.visible));
      min(column.wipLimit, 1);
      validate(column.wipLimit, ({ value }) =>
        value() !== null && !Number.isInteger(value())
          ? { kind: 'wholeNumber', message: messages.wholeNumber() }
          : undefined
      );
    });
    applyEach(schemaPath.swimlanes, swimlane => {
      requiredText(swimlane.name);
      requiredText(swimlane.filterString);
    });
  });
}
