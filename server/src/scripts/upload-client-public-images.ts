import { readdir } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { requireCloudinary } from "../lib/cloudinary";

type UploadTask = { source: string; publicId: string; label: string };

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif"]);
const workspaceRoot = resolve(process.cwd(), "..");

async function findImageFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return findImageFiles(path);
    return entry.isFile() && allowedExtensions.has(extname(entry.name).toLowerCase()) ? [path] : [];
  }));
  return nested.flat();
}

async function main(): Promise<void> {
  const publicRoot = resolve(workspaceRoot, "client", "public");
  const files = await findImageFiles(publicRoot);
  const tasks: UploadTask[] = files.map((source) => {
    const path = relative(publicRoot, source).replace(/\\/g, "/");
    const extension = extname(path);
    const publicPath = path.slice(0, -extension.length).replace(/\s+/g, "-");
    return {
      source,
      publicId: `airfare-travel/client/public/${publicPath}`,
      label: `client/public/${path}`,
    };
  });

  if (tasks.length === 0) throw new Error("No public image assets were found to upload.");
  if (process.argv.includes("--dry-run")) {
    console.info(`Dry run: ${tasks.length} client public image(s) are ready for Cloudinary.`);
    return;
  }

  requireCloudinary();
  const failures: string[] = [];
  let uploaded = 0;
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < tasks.length) {
      const task = tasks[nextIndex];
      nextIndex += 1;
      try {
        await cloudinary.uploader.upload(task.source, {
          public_id: task.publicId,
          resource_type: "image",
          overwrite: true,
          invalidate: true,
        });
        uploaded += 1;
      } catch (error) {
        failures.push(`${task.label}: ${error instanceof Error ? error.message : "upload failed"}`);
      }
    }
  };

  await Promise.all(Array.from({ length: 4 }, worker));
  console.info(`Uploaded ${uploaded} of ${tasks.length} client public images to Cloudinary.`);
  if (failures.length > 0) {
    failures.forEach((failure) => console.error(failure));
    throw new Error(`${failures.length} client public image(s) could not be uploaded.`);
  }
}

void main().catch((error: unknown) => {
  console.error("Client public image upload failed:", error);
  process.exitCode = 1;
});
