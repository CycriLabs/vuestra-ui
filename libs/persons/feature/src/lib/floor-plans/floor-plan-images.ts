import { FloorImageResolver } from '@eam-js/components/floor-editor';
import { FloorPlansApiService } from '@eam-js/persons/data-access';
import { lastValueFrom } from 'rxjs';

/** Reference prefix of background images stored as attachments. */
const ATTACHMENT_REF = 'attachment:';

/**
 * Resolves the background images of a floor plan for `vx-floor-editor` and
 * `vx-floor-viewer`: stored images need the bearer token to be downloaded and
 * are shown as object URLs; other references are plain URLs.
 */
export function floorPlanImageResolver(
  service: FloorPlansApiService,
  organizationId: () => string,
  floorPlanId: () => string
): FloorImageResolver {
  return async ref => {
    if (!ref.startsWith(ATTACHMENT_REF)) return ref;
    const image = await lastValueFrom(
      service.downloadImage(
        organizationId(),
        floorPlanId(),
        ref.slice(ATTACHMENT_REF.length)
      )
    );
    return URL.createObjectURL(image);
  };
}
