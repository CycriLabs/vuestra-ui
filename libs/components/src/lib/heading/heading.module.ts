import { NgModule } from '@angular/core';
import {
  HeadingActionsDirective,
  HeadingComponent,
  HeadingTitleComponent,
} from './heading.component';

@NgModule({
  declarations: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingActionsDirective,
  ],
  exports: [HeadingComponent, HeadingTitleComponent, HeadingActionsDirective],
})
export class HeadingModule {}
