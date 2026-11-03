import { NgModule } from '@angular/core';
import { ApiDocs } from './api-docs';
import { DemoContainer, DemoDescription, DemoTitle } from './demo-container';
import { DemoControls, DemoSection } from './demo-section';
import { DocsCodeBlock } from './docs-code-block/docs-code-block';

@NgModule({
  imports: [
    ApiDocs,
    DemoContainer,
    DemoTitle,
    DemoDescription,
    DemoSection,
    DemoControls,
    DocsCodeBlock,
  ],
  exports: [
    ApiDocs,
    DemoContainer,
    DemoTitle,
    DemoDescription,
    DemoSection,
    DemoControls,
    DocsCodeBlock,
  ],
})
export class DemoComponents {}
