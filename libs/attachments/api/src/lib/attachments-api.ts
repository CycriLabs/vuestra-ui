import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class AttachmentsApi {
  static readonly context = 'attachments';
  static readonly builder = new ApiUrlBuilder(AttachmentsApi.context);

  static readonly command = {
    base: () => AttachmentsApi.builder.command().build(),
  };

  static readonly query = {
    base: () => AttachmentsApi.builder.query().build(),
    attachment: (id: string) =>
      AttachmentsApi.builder.query().build(`${id}/download`),
  };
}
