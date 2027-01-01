import { inject, Injector, Signal } from '@angular/core';
import { AgentSessionStatus } from '@vuestra/agent-sessions/api';
import {
  provideI18nFeatureScope,
  translateObjectSignal,
} from '@vuestra/core/i18n';

/** The translation scope of the shared parts of the agent sessions. */
export function provideAgentSessionsSharedI18nScope() {
  return provideI18nFeatureScope(
    'agentSessionsShared',
    lang => import(`../i18n/${lang}.json`)
  );
}

/**
 * The names of the statuses, e.g. for a filter; empty until the translations
 * are loaded. Must be called in an injection context.
 */
export function injectSessionStatusLabels(): Signal<
  Partial<Record<AgentSessionStatus, string>>
> {
  return translateObjectSignal(
    'status',
    {},
    undefined,
    Injector.create({
      providers: [provideAgentSessionsSharedI18nScope()],
      parent: inject(Injector),
    })
  );
}
