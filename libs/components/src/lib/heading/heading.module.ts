import { NgModule } from '@angular/core';
import {
  HeadingActionsDirective,
  HeadingComponent,
  HeadingMenubarDirective,
  HeadingTitleComponent,
} from './heading.component';

@NgModule({
  imports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
  exports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
})
export class HeadingModule {}
