import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const APP_ROOT = process.cwd();
const ALLOWED_ROOTS: Record<string, string> = {
  out: path.resolve(/*turbopackIgnore: true*/ APP_ROOT, "out"),
  atlas: path.resolve(/*turbopackIgnore: true*/ APP_ROOT, "assets", "style-atlas", "videos"),
};

const MIME_MAP: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: parts } = await context.params;
  if (!parts || parts.length < 2) {
    return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
  }

  const [bucket, ...rest] = parts;
  const rootDir = ALLOWED_ROOTS[bucket];
  if (!rootDir) {
    return NextResponse.json({ error: "Unknown media bucket" }, { status: 404 });
  }

  const target = path.resolve(rootDir, ...rest.map((p) => decodeURIComponent(p)));
  const ext = path.extname(target).toLowerCase();
  const contentType = MIME_MAP[ext];
  if (!target.startsWith(rootDir + path.sep) || !contentType) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!fs.existsSync(/*turbopackIgnore: true*/ target) || !fs.statSync(/*turbopackIgnore: true*/ target).isFile()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const realRoot = fs.realpathSync(/*turbopackIgnore: true*/ rootDir);
  const realTarget = fs.realpathSync(/*turbopackIgnore: true*/ target);
  if (!realTarget.startsWith(realRoot + path.sep)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const stat = fs.statSync(target);
  const total = stat.size;
  const range = req.headers.get("range");

  if (range && contentType.startsWith("video/")) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    const start = match[1] ? parseInt(match[1], 10) : 0;
    const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : Math.min(start + 2 * 1024 * 1024 - 1, total - 1);
    if (start >= total || start > end) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    const chunkSize = end - start + 1;
    const stream = fs.createReadStream(target, { start, end });
    const webStream = new ReadableStream({
      start(controller) {
        stream.on("data", (chunk) => controller.enqueue(chunk));
        stream.on("end", () => controller.close());
        stream.on("error", (err) => controller.error(err));
      },
      cancel() {
        stream.destroy();
      },
    });
    return new NextResponse(webStream, {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Range": `bytes ${start}-${end}/${total}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const stream = fs.createReadStream(target);
  const webStream = new ReadableStream({
    start(controller) {
      stream.on("data", (chunk) => controller.enqueue(chunk));
      stream.on("end", () => controller.close());
      stream.on("error", (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      "Content-Length": String(total),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
