import { AgGridModule } from '@ag-grid-community/angular';
import { ClientSideRowModelModule } from '@ag-grid-community/client-side-row-model';
import { ModuleRegistry } from '@ag-grid-community/core';
import { InfiniteRowModelModule } from '@ag-grid-community/infinite-row-model';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DataGridBuilderService } from './data-grid-builder.service';
import { DataGridComponent } from './data-grid.component';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  InfiniteRowModelModule,
]);

@NgModule({
  imports: [CommonModule, AgGridModule],
  declarations: [DataGridComponent],
  exports: [DataGridComponent],
  providers: [DataGridBuilderService],
})
export class DataGridModule {}
