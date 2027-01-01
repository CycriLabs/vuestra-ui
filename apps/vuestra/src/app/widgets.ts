import { provideWidgets } from '@vuestra/dashboard/widgets';
import {
  assignedIssuesWidget,
  lastCreatedIssuesWidget,
} from '@vuestra/projects/widgets';

/**
 * The widgets of the dashboard. The domains bring them, and only the app knows
 * all domains.
 */
export function provideAppWidgets() {
  return provideWidgets(
    [assignedIssuesWidget, lastCreatedIssuesWidget],
    // a new dashboard starts with these
    [assignedIssuesWidget]
  );
}
