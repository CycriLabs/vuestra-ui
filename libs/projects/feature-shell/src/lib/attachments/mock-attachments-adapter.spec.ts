import { firstValueFrom } from 'rxjs';
import { mockAttachmentsAdapter } from './mock-attachments-adapter';

describe('mockAttachmentsAdapter', () => {
  const report = new File(['report'], 'report.pdf', {
    type: 'application/pdf',
  });

  function adapter(id = crypto.randomUUID()) {
    return mockAttachmentsAdapter(['attachments', 'PROJECT', id], 'person-1');
  }

  it('should list uploaded attachments', async () => {
    const attachments = adapter();

    await firstValueFrom(attachments.upload(report, 'Report'));

    expect(await firstValueFrom(attachments.list())).toEqual([
      expect.objectContaining({
        displayName: 'Report',
        originalName: 'report.pdf',
        mimeType: 'application/pdf',
        size: report.size,
        creator: 'person-1',
      }),
    ]);
  });

  it('should keep the attachments per entity', async () => {
    const id = crypto.randomUUID();
    await firstValueFrom(adapter(id).upload(report));

    expect(await firstValueFrom(adapter(id).list())).toHaveLength(1);
    expect(await firstValueFrom(adapter().list())).toEqual([]);
  });

  it('should download the uploaded content', async () => {
    const attachments = adapter();
    await firstValueFrom(attachments.upload(report));
    const [attachment] = await firstValueFrom(attachments.list());

    expect(await firstValueFrom(attachments.download(attachment))).toBe(report);
  });

  it('should remove an attachment', async () => {
    const attachments = adapter();
    await firstValueFrom(attachments.upload(report));
    const [attachment] = await firstValueFrom(attachments.list());

    await firstValueFrom(attachments.remove(attachment));

    expect(await firstValueFrom(attachments.list())).toEqual([]);
    await expect(
      firstValueFrom(attachments.download(attachment))
    ).rejects.toThrow();
  });
});
