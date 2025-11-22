import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { NgModule } from '@angular/core';
import { PopoverContainer } from './popover-container';
import { PopoverTrigger } from './popover-trigger';
import { PopoverService } from './popover.service';

@NgModule({
  imports: [OverlayModule, PortalModule],
  declarations: [PopoverContainer, PopoverTrigger],
  providers: [PopoverService],
  exports: [PopoverTrigger],
})
export class PopoverModule {}
