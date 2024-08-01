import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  Inject,
  OnInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import { AuthFacade } from '@eam-js/auth/data-access';
import {
  ConfirmationDialogModule,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import {
  NavigationFacade,
  NavigationModule,
} from '@eam-js/components/navigation';
import { WINDOW_TOKEN } from '@eam-js/core';
import { LoggedInUserMenuComponent } from '@eam-js/users/ui';
import { UserDto } from '@eam-js/users/api';

@Component({
  standalone: true,
  imports: [
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatToolbarModule,
    ConfirmationDialogModule,
    LoggedInUserMenuComponent,
    NavigationModule,
  ],
  selector: 'app-shell',
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent implements OnInit {
  user = toSignal<UserDto | null>(this.authFacade.user$, {
    initialValue: null,
  });
  isSidenavOpen = toSignal(this.navigationFacade.isSidenavOpen$, {
    initialValue: true,
  });

  isSideBySide = true;
  private readonly sideBySideWidth = 992;

  constructor(
    @Inject(WINDOW_TOKEN) private readonly window: Window,
    private readonly authFacade: AuthFacade,
    private readonly navigationFacade: NavigationFacade,
    private readonly confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.onResize(this.window.innerWidth);
  }

  @HostListener('window:resize', ['$event.target.innerWidth'])
  onResize(width: number) {
    this.isSideBySide = width > this.sideBySideWidth;
  }

  onToggleSidenav() {
    this.navigationFacade.toggleSidenav();
  }

  onSignIn() {
    this.authFacade.goToSignIn();
  }

  onSignOut() {
    this.confirmationService
      .open({
        title: 'Sign Out',
        message: 'Are you sure you want to sign out?',
      })
      .subscribe(confirmed => {
        if (confirmed) {
          this.authFacade.signOut();
        }
      });
  }

  get mode() {
    return this.isSideBySide ? 'side' : 'over';
  }
}
