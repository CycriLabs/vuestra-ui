/** Material icon for a file of the given MIME type. */
export function fileIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) {
    return 'image';
  }
  return mimeType === 'application/pdf' ? 'picture_as_pdf' : 'attach_file';
}

/** Human-readable size of a file, e.g. `12 KB`. */
export function fileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kilobytes = bytes / 1024;
  return kilobytes < 1024
    ? `${Math.round(kilobytes)} KB`
    : `${(kilobytes / 1024).toFixed(1)} MB`;
}

/** Saves the blob as a file with the given name via the browser. */
export function saveFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
