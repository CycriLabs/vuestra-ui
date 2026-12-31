import { Component } from '@angular/core';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';

@Component({
  selector: 'agent-sessions-shell',
  imports: [FeatureShellContainer],
  template: `<vx-feature-shell-container />`,
})
export class AgentSessionsShell {}
