import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DateTimeDisplayComponent } from './date-time-display.component';

@NgModule({
  imports: [CommonModule],
  declarations: [DateTimeDisplayComponent],
  exports: [DateTimeDisplayComponent],
})
export class DateTimeDisplayModule {}
