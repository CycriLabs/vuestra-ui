import { NgModule } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { SelectComponent } from './select.component';

@NgModule({
  imports: [NgSelectModule],
  declarations: [SelectComponent],
  exports: [SelectComponent],
})
export class SelectModule {}
