import { env } from "../../config/env.js";
import { LocalStorageAdapter } from "./local.adapter.js";
import { CloudinaryStorageAdapter } from "./cloudinary.adapter.js";
import type { StorageAdapter } from "./types.js";

export function getStorageAdapter(): StorageAdapter {
  if (env.STORAGE_DRIVER === "cloudinary") {
    return new CloudinaryStorageAdapter();
  }
  return new LocalStorageAdapter();
}
