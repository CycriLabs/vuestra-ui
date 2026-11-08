import { NgModule } from '@angular/core';
import {
  HeadingActionsDirective,
  HeadingBadgeDirective,
  HeadingComponent,
  HeadingDescriptionDirective,
  HeadingMenubarDirective,
  HeadingTagsDirective,
  HeadingTitleComponent,
} from './heading.component';

@NgModule({
  imports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingBadgeDirective,
    HeadingDescriptionDirective,
    HeadingTagsDirective,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
  exports: [
    HeadingComponent,
    HeadingTitleComponent,
    HeadingBadgeDirective,
    HeadingDescriptionDirective,
    HeadingTagsDirective,
    HeadingActionsDirective,
    HeadingMenubarDirective,
  ],
})
export class HeadingModule {}
