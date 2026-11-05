import { Component, computed, inject, input } from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';

/** Image stored as a note asset (downloaded with the user's token). */
@Component({
  selector: 'asset-image',
  template: `
    @if (url(); as url) {
      <img class="block h-auto w-full rounded-lg" [alt]="alt()" [src]="url" />
    } @else {
      <div class="bg-muted aspect-video w-full animate-pulse rounded-lg"></div>
    }
  `,
  host: { class: 'block' },
})
export class AssetImage {
  readonly assetId = input.required<string>();
  readonly alt = input('');

  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly query = injectQuery(() =>
    this.repository.assetUrl(this.assetId())
  );
  protected readonly url = computed(() => this.query.data() ?? null);
}
