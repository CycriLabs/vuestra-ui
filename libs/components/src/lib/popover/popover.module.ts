import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { NgModule } from '@angular/core';
import { PopoverContainer } from './popover-container';
import { PopoverTrigger } from './popover-trigger';
import { PopoverService } from './popover.service';

@NgModule({
  imports: [OverlayModule, PortalModule, PopoverTrigger, PopoverContainer],
  providers: [PopoverService],
  exports: [PopoverTrigger, PopoverContainer],
})
export class PopoverModule {}
