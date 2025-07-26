import { NgModule } from '@angular/core';
import { ApiDocs } from './api-docs';
import { DemoContainer, DemoDescription, DemoTitle } from './demo-container';
import { DemoControls, DemoSection } from './demo-section';

@NgModule({
  imports: [
    ApiDocs,
    DemoContainer,
    DemoTitle,
    DemoDescription,
    DemoSection,
    DemoControls,
  ],
  exports: [
    ApiDocs,
    DemoContainer,
    DemoTitle,
    DemoDescription,
    DemoSection,
    DemoControls,
  ],
})
export class DemoComponents {}
