import { readdir, readFile, unlink } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { requireCloudinary } from "../lib/cloudinary";
import { MediaAsset } from "../models/MediaAsset";

type UploadTask = { source: string; publicId: string; label: string };
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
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

async function staticImageTasks(scope: "client" | "admin"): Promise<UploadTask[]> {
  const imageRoot = resolve(workspaceRoot, scope, "public", "images");
  const files = await findImageFiles(imageRoot);
  return files.map((file) => {
    const path = relative(imageRoot, file).replace(/\\/g, "/");
    const extension = extname(path);
    return {
      source: file,
      publicId: `airfare-travel/${scope}/images/${path.slice(0, -extension.length)}`,
      label: `${scope}/public/images/${path}`,
    };
  });
}

function remotePublicId(source: string): string {
  const url = new URL(source);
  const extension = extname(url.pathname);
  const host = url.hostname.replace(/\./g, "-");
  return `airfare-travel/legacy/${host}${url.pathname.slice(0, -extension.length)}`;
}

async function legacyImageTasks(): Promise<UploadTask[]> {
  const dataPath = resolve(workspaceRoot, "client", "src", "lib", "data.ts");
  const contentPath = resolve(workspaceRoot, "client", "src", "lib", "content.ts");
  const [data, content] = await Promise.all([readFile(dataPath, "utf8"), readFile(contentPath, "utf8")]);
  const urls = new Set<string>();
  const extensionPattern = "(?:jpg|jpeg|png|webp|gif|svg)";

  for (const match of data.matchAll(new RegExp(`\\$\\{MEDIA\\}/([^\\s\\x60\"']+?\\.${extensionPattern})`, "gi"))) {
    urls.add(`https://www.airfaretravelinfo.com/wp-content/uploads/${match[1]}`);
  }
  for (const source of [data, content]) {
    const imageUrlPattern = new RegExp(`https?://[^\\s\\x60\"'(),]+?\\.${extensionPattern}`, "gi");
    for (const match of source.matchAll(imageUrlPattern)) urls.add(match[0]);
  }

  return [...urls].map((source) => ({
    source,
    publicId: remotePublicId(source),
    label: source,
  }));
}

async function migrateExistingMedia(): Promise<{ migrated: number; failures: string[] }> {
  const assets = await MediaAsset.find({ cloudinaryPublicId: { $exists: false }, fileName: { $exists: true } });
  const failures: string[] = [];
  let migrated = 0;
  for (const asset of assets) {
    if (!asset.fileName) continue;
    const filePath = resolve(process.cwd(), "uploads", asset.fileName);
    let uploaded: Awaited<ReturnType<typeof cloudinary.uploader.upload>>;
    try {
      uploaded = await cloudinary.uploader.upload(filePath, {
        folder: "airfare-travel/media",
        public_id: String(asset._id),
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });
      await MediaAsset.updateOne(
        { _id: asset._id },
        { $set: { cloudinaryPublicId: uploaded.public_id, cloudinaryUrl: uploaded.secure_url }, $unset: { fileName: 1 } },
      );
      migrated += 1;
    } catch (error) {
      failures.push(`${asset.name}: ${error instanceof Error ? error.message : "migration failed"}`);
      continue;
    }
    try {
      await unlink(filePath);
    } catch (error) {
      failures.push(`${asset.name}: Cloudinary migration succeeded, but the old local file could not be removed.`);
      console.error(error);
    }
  }
  return { migrated, failures };
}

async function main(): Promise<void> {
  const tasks = [
    ...await staticImageTasks("client"),
    ...await staticImageTasks("admin"),
    ...await legacyImageTasks(),
  ];
  if (process.argv.includes("--dry-run")) {
    console.info(`Dry run: ${tasks.length} static and legacy image(s) are ready for Cloudinary.`);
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
  console.info(`Uploaded ${uploaded} of ${tasks.length} static images to Cloudinary.`);
  if (failures.length > 0) {
    failures.forEach((failure) => console.error(failure));
    throw new Error(`${failures.length} static image(s) could not be migrated.`);
  }

  await connectDatabase();
  try {
    const result = await migrateExistingMedia();
    console.info(`Migrated ${result.migrated} existing media-library image(s) to Cloudinary.`);
    if (result.failures.length > 0) {
      result.failures.forEach((failure) => console.error(failure));
      throw new Error(`${result.failures.length} existing media-library image(s) could not be migrated.`);
    }
  } finally {
    await disconnectDatabase();
  }
}

void main().catch((error: unknown) => {
  console.error("Static image migration failed:", error);
  process.exitCode = 1;
});
