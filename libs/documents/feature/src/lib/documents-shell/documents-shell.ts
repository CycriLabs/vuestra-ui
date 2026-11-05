import { Component } from '@angular/core';
import {
  FeatureShellContainer,
  FeatureShellSidebar,
} from '@vuestra/components/feature-shell-container';
import { DocumentsActions } from '../state/documents-actions';
import { DocumentsSidebar } from './documents-sidebar/documents-sidebar';

@Component({
  selector: 'documents-shell',
  imports: [FeatureShellContainer, FeatureShellSidebar, DocumentsSidebar],
  template: `
    <vx-feature-shell-container fallbackTitle="documents.manager">
      <documents-sidebar *vxShellSidebar />
    </vx-feature-shell-container>
  `,
  providers: [DocumentsActions],
})
export class DocumentsShell {}
