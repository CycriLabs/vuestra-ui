import { NgModule } from '@angular/core';
import {
  HeadingActionsDirective,
  HeadingBadgeDirective,
  HeadingComponent,
  HeadingDescriptionDirective,
  HeadingMenubarDirective,
  HeadingTitleComponent,
} from './heading.component';

@NgModule({
  imports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingBadgeDirective,
    HeadingDescriptionDirective,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
  exports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingBadgeDirective,
    HeadingDescriptionDirective,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
})
export class HeadingModule {}
