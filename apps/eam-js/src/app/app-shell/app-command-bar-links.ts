import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [MatButtonModule],
  selector: 'app-command-bar-links',
  template: ` <div class="grid px-2 flex-grow-1 align-self-start">
    <div class="col-6 d-flex flex-column gap-1">
      <div class="text-uppercase text-muted text-small">Finances</div>
      <a mat-stroked-button routerLink="/finances/dashboard"> Dashboard </a>
      <a mat-stroked-button routerLink="/finances/accounts">Accounts</a>
      <a mat-stroked-button routerLink="/finances/transactions">
        Transactions
      </a>
    </div>

    <div class="col-6 d-flex flex-column gap-1">
      <div class="text-uppercase text-muted text-small">Projects</div>
      <a mat-stroked-button routerLink="/projects">Overview</a>
      <a mat-stroked-button routerLink="/issues">Issues</a>
    </div>

    <div class="col-6 d-flex flex-column gap-1">
      <div class="text-uppercase text-muted text-small">Personal</div>
      <a mat-stroked-button routerLink="/users/profiles">Profile</a>
      <a mat-stroked-button routerLink="/settings">Settings</a>
    </div>

    <div class="col-6 d-flex flex-column gap-1">
      <div class="text-uppercase text-muted text-small">About</div>
      <a mat-stroked-button routerLink="/blog">Blog</a>
    </div>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'w-100 overflow-hidden overflow-y-auto' },
})
export class AppCommandBarLinksComponent {}
