import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ErrorsModule, ErrorViewComponent } from '@eam-js/components/error';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        component: ErrorViewComponent,
      },
      {
        path: '**',
        redirectTo: '',
      },
    ]),
    ErrorsModule,
  ],
})
export class ErrorRouteModule {}
