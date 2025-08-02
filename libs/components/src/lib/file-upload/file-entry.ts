export interface FileSystemEntry {
  name: string;
  isDirectory: boolean;
  isFile: boolean;
}

export interface FileSystemEntryMetadata {
  modificationTime?: Date;
  size?: number;
}

export interface FileSystemDirectoryReader {
  readEntries(successCallback: (result: FileSystemEntry[]) => void): void;
}

export interface FileSystemFlags {
  create?: boolean;
  exclusive?: boolean;
}

export interface FileSystemDirectoryEntry extends FileSystemEntry {
  isDirectory: true;
  isFile: false;
  createReader(): FileSystemDirectoryReader;
}

export interface FileSystemFileEntry extends FileSystemEntry {
  isDirectory: false;
  isFile: true;
  file<T>(callback: (file: File) => T): T;
}

/**
 * The param fileEntry is an instance of {@link FileSystemFileEntry} or {@link FileSystemDirectoryEntry}.
 * It can be checked using the {@link FileSystemEntry.isFile} or {@link FileSystemEntry.isDirectory}
 * properties of the given {@link FileSystemEntry}.
 */
export class FileEntry {
  constructor(
    public readonly relativePath: string,
    public readonly fileSystemEntry: FileSystemEntry
  ) {}
}
