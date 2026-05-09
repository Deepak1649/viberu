export interface StoredFileResult {
  /** Public URL served to clients */
  url: string;
  /** Optional provider-specific id for deletes */
  externalId?: string;
}

export interface StorageAdapter {
  save(params: {
    buffer: Buffer;
    mimeType: string;
    originalName: string;
    folder: string;
  }): Promise<StoredFileResult>;
}
