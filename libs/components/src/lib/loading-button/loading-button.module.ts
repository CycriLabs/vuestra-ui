import { NgModule } from '@angular/core';
import { LoadingButtonDirective } from './loading-button.directive';

@NgModule({
  declarations: [LoadingButtonDirective],
  exports: [LoadingButtonDirective],
})
export class LoadingButtonModule {}
