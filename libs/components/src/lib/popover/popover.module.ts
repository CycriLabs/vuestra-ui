import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PopoverContainerComponent } from './popover-container.component';
import { PopoverTriggerDirective } from './popover-trigger.directive';
import { PopoverService } from './popover.service';

@NgModule({
  imports: [CommonModule, OverlayModule, PortalModule],
  declarations: [PopoverContainerComponent, PopoverTriggerDirective],
  exports: [PopoverTriggerDirective],
  providers: [PopoverService],
})
export class PopoverModule {}
