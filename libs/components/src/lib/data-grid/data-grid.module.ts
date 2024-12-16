import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AgGridModule } from 'ag-grid-angular';
import {
  AllCommunityModule,
  ClientSideRowModelModule,
  InfiniteRowModelModule,
  ModuleRegistry,
} from 'ag-grid-community';
import { LinkComponent } from './components/link.component';
import { DataGridBuilderService } from './data-grid-builder.service';
import { DataGridComponent } from './data-grid.component';

ModuleRegistry.registerModules([
  AllCommunityModule,
  ClientSideRowModelModule,
  InfiniteRowModelModule,
]);

@NgModule({
  imports: [RouterModule, AgGridModule],
  declarations: [LinkComponent, DataGridComponent],
  exports: [DataGridComponent],
  providers: [DataGridBuilderService],
})
export class DataGridModule {}
