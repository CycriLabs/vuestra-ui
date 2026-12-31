/**
 * The image types the file selection of the receipt dialogs offers. The
 * backend reads a few more, but the AI model documents only these two of them,
 * and most browsers cannot preview TIFF. Dropped files are only checked by
 * the backend.
 */
export const RECEIPT_FILE_TYPES = 'image/jpeg,image/png';
