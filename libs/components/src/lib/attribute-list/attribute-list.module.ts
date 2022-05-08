import { NgModule } from '@angular/core';
import { AttributeListComponent } from './attribute-list.component';
import { AttributeComponent } from './attribute.component';

@NgModule({
  declarations: [AttributeListComponent, AttributeComponent],
  exports: [AttributeListComponent, AttributeComponent],
})
export class AttributeListModule {}
