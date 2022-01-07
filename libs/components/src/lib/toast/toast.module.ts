import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ToastrModule } from 'ngx-toastr';

@NgModule({
  imports: [CommonModule, ToastrModule.forRoot()],
})
export class ToastModule {}
