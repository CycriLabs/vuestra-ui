import {
  required,
  schema,
  SchemaPath,
  SchemaPathTree,
  validate,
} from '@angular/forms/signals';
import {
  CompleteSprintDto,
  CreateSprintDto,
  SprintDto,
  StartSprintDto,
  UpdateSprintDto,
} from '@vuestra/projects/api';

/** Days of a sprint started without planned end date, two weeks by default. */
export const DEFAULT_SPRINT_DAYS = 14;

/** Name, goal and dates of a sprint as edited by the sprint dialog. */
export interface SprintModel {
  name: string;
  goal: string;
  /** `yyyy-MM-dd`, empty if unset. */
  startDate: string;
  /** `yyyy-MM-dd`, empty if unset. */
  endDate: string;
}

/** Dates and goal of a sprint as edited by the start dialog. */
export interface StartSprintModel {
  startDate: string;
  endDate: string;
  goal: string;
}

/** Where the complete dialog moves the unfinished issues. */
export interface CompleteSprintModel {
  /** ID of a planned sprint, empty for the backlog. */
  targetSprintId: string;
}

/** Number and estimation sum (minutes) of issues. */
export interface IssueSummary {
  issues: number;
  estimation: number;
}

/** Formats a date as `yyyy-MM-dd` in local time. */
export function formatLocalDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  return formatLocalDate(new Date(year, month - 1, day + days));
}

export function toSprintModel(sprint?: SprintDto | null): SprintModel {
  return {
    name: sprint?.name ?? '',
    goal: sprint?.goal ?? '',
    startDate: sprint?.startDate ?? '',
    endDate: sprint?.endDate ?? '',
  };
}

export function toCreateSprint(model: SprintModel): CreateSprintDto {
  const goal = model.goal.trim();
  return {
    name: model.name.trim(),
    ...(goal ? { goal } : {}),
    ...(model.startDate ? { startDate: model.startDate } : {}),
    ...(model.endDate ? { endDate: model.endDate } : {}),
  };
}

/**
 * Changes of a sprint: an empty goal removes the goal, empty dates keep the
 * dates, as the backend can't remove them.
 */
export function toUpdateSprint(model: SprintModel): UpdateSprintDto {
  return {
    name: model.name.trim(),
    goal: model.goal.trim(),
    ...(model.startDate ? { startDate: model.startDate } : {}),
    ...(model.endDate ? { endDate: model.endDate } : {}),
  };
}

/**
 * Proposes the planned dates of the sprint, else a sprint of
 * {@link DEFAULT_SPRINT_DAYS} days from today.
 */
export function toStartSprintModel(
  sprint: SprintDto,
  today: Date
): StartSprintModel {
  const startDate = sprint.startDate ?? formatLocalDate(today);
  return {
    startDate,
    endDate: sprint.endDate ?? addDays(startDate, DEFAULT_SPRINT_DAYS - 1),
    goal: sprint.goal ?? '',
  };
}

/** The goal is always sent, an empty goal removes it. */
export function toStartSprint(model: StartSprintModel): StartSprintDto {
  return {
    startDate: model.startDate,
    endDate: model.endDate,
    goal: model.goal.trim(),
  };
}

export function toCompleteSprint(
  model: CompleteSprintModel
): CompleteSprintDto {
  return model.targetSprintId ? { targetSprintId: model.targetSprintId } : {};
}

function requiredText(path: SchemaPath<string>) {
  required(path);
  validate(path, ({ value }) =>
    value() && !value().trim() ? { kind: 'required' } : undefined
  );
}

/** The end date must not be before the start date; ISO dates sort as text. */
function endNotBeforeStart(
  path: SchemaPathTree<{ startDate: string; endDate: string }>,
  message: () => string
) {
  validate(path.endDate, ({ value, valueOf }) => {
    const start = valueOf(path.startDate);
    return start && value() && value() < start
      ? { kind: 'endBeforeStart', message: message() }
      : undefined;
  });
}

/**
 * @param messages messages of the errors that have no generic message
 */
export function sprintSchema(messages: { endBeforeStart: () => string }) {
  return schema<SprintModel>(schemaPath => {
    requiredText(schemaPath.name);
    endNotBeforeStart(schemaPath, messages.endBeforeStart);
  });
}

/**
 * @param messages messages of the errors that have no generic message
 */
export function startSprintSchema(messages: { endBeforeStart: () => string }) {
  return schema<StartSprintModel>(schemaPath => {
    required(schemaPath.startDate);
    required(schemaPath.endDate);
    endNotBeforeStart(schemaPath, messages.endBeforeStart);
  });
}
