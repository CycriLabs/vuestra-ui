import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-shell',
  imports: [RouterModule],
  template: `<router-outlet />`,
})
export class AppShell {}
