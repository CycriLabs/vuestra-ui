import { NgModule } from '@angular/core';
import {
  HeadingActionsDirective,
  HeadingComponent,
  HeadingTitleComponent,
} from './heading.component';

@NgModule({
  imports: [HeadingComponent, HeadingTitleComponent, HeadingActionsDirective],
  exports: [HeadingComponent, HeadingTitleComponent, HeadingActionsDirective],
})
export class HeadingModule {}
