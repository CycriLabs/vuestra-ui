import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { SkeletonModule } from '../skeleton';
import { NavItemComponent } from './nav-item/nav-item.component';
import { NavMenuComponent } from './nav-menu/nav-menu.component';

@NgModule({
  imports: [CommonModule, RouterModule, MatIconModule, SkeletonModule],
  declarations: [NavItemComponent, NavMenuComponent],
  exports: [NavMenuComponent],
})
export class NavigationModule {}
