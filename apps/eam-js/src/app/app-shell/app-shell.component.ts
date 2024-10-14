import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import {
  ConfirmationDialogComponent,
  ConfirmationService,
} from '@eam-js/components/confirmation-dialog';
import {
  NavigationFacade,
  NavigationModule,
} from '@eam-js/components/navigation';
import { WINDOW_TOKEN } from '@eam-js/core';
import { AuthService } from '@eam-js/core/auth';
import { LoggedInUserMenuComponent } from '@eam-js/users/ui';
import { truthy } from '@eam-js/utilities/rxjs';

const sideBySideWidth = 992;

@Component({
  standalone: true,
  imports: [
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatToolbarModule,
    ConfirmationDialogComponent,
    LoggedInUserMenuComponent,
    NavigationModule,
  ],
  selector: 'app-shell',
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent implements OnInit {
  readonly #navigationFacade = inject(NavigationFacade);
  readonly #confirmationService = inject(ConfirmationService);
  readonly #authService = inject(AuthService);
  readonly #window = inject(WINDOW_TOKEN);

  isSidenavOpen = toSignal(this.#navigationFacade.isSidenavOpen$, {
    initialValue: true,
  });
  isSideBySide = signal(true);
  mode = computed(() => (this.isSideBySide() ? 'side' : 'over'));

  user = this.#authService.user;

  ngOnInit() {
    this.onResize(this.#window.innerWidth);
  }

  @HostListener('window:resize', ['$event.target.innerWidth'])
  onResize(width: number) {
    this.isSideBySide.set(width > sideBySideWidth);
  }

  onToggleSidenav() {
    this.#navigationFacade.toggleSidenav();
  }

  onSignIn() {
    this.#authService.signIn();
  }

  onSignOut() {
    this.#confirmationService
      .open({
        title: 'Sign Out',
        message: 'Are you sure you want to sign out?',
      })
      .pipe(truthy())
      .subscribe(() => this.#authService.signOut());
  }
}
