import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { NgModule } from '@angular/core';
import { PopoverContainerComponent } from './popover-container.component';
import { PopoverTriggerDirective } from './popover-trigger.directive';
import { PopoverService } from './popover.service';

@NgModule({
  imports: [OverlayModule, PortalModule],
  declarations: [PopoverContainerComponent, PopoverTriggerDirective],
  providers: [PopoverService],
  exports: [PopoverTriggerDirective],
})
export class PopoverModule {}
