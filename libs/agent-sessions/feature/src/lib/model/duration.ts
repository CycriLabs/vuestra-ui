import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { formatDuration } from '@vuestra/core/l10n';

/** The time between start and end, e.g. `2 h 30 min`; empty without an end. */
export function sessionDuration({
  startTime,
  endTime,
}: Pick<AgentSessionDto, 'startTime' | 'endTime'>): string {
  return endTime
    ? formatDuration(Date.parse(endTime) - Date.parse(startTime))
    : '';
}
