import type { StorageAdapter, StoredFileResult } from "./types.js";
import { env } from "../../config/env.js";

/**
 * Stub ready for `cloudinary` SDK — swap when CLOUDINARY_* env vars are set.
 * Keeps multer → adapter pipeline identical across environments.
 */
export class CloudinaryStorageAdapter implements StorageAdapter {
  async save(_params: {
    buffer: Buffer;
    mimeType: string;
    originalName: string;
    folder: string;
  }): Promise<StoredFileResult> {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary adapter requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET");
    }
    throw new Error(
      "Cloudinary upload not wired — install `cloudinary` and implement upload_stream here. Use STORAGE_DRIVER=local for now.",
    );
  }
}
