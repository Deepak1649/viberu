import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type { StorageAdapter, StoredFileResult } from "./types.js";
import { env } from "../../config/env.js";

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private baseDir = env.UPLOAD_DIR) {}

  async save(params: {
    buffer: Buffer;
    mimeType: string;
    originalName: string;
    folder: string;
  }): Promise<StoredFileResult> {
    const ext = path.extname(params.originalName) || ".bin";
    const name = `${crypto.randomUUID()}${ext}`;
    const dir = path.join(this.baseDir, params.folder);
    await fs.mkdir(dir, { recursive: true });
    const filePath = path.join(dir, name);
    await fs.writeFile(filePath, params.buffer);
    const publicPath = `/uploads/${params.folder}/${name}`;
    const url = `${env.PUBLIC_BASE_URL}${publicPath}`;
    return { url };
  }
}
