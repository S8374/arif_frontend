import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getServerSiteConfig } from "@/lib/server-site-config";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

async function readFallbackLogo() {
  const fallbackPath = path.join(process.cwd(), "public", "brand-logo.png");
  const bytes = await fs.readFile(fallbackPath);
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}

export async function GET() {
  const cfg = await getServerSiteConfig();
  const target = (cfg.faviconUrl || cfg.logoUrl || "/brand-logo.png").trim();

  try {
    // 1. Inline base64 data URL uploaded via Admin Panel
    const dataMatch = target.match(
      /^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=]+)$/i,
    );
    if (dataMatch) {
      const mime = dataMatch[1];
      const buffer = Buffer.from(dataMatch[2], "base64");
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": mime,
          "Cache-Control": "no-store, must-revalidate",
        },
      });
    }

    // 2. External image URL
    if (/^https?:\/\//i.test(target)) {
      const remoteRes = await fetch(target, {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      if (remoteRes.ok) {
        const contentType =
          remoteRes.headers.get("content-type") || "image/png";
        const arrBuf = await remoteRes.arrayBuffer();
        return new NextResponse(Buffer.from(arrBuf), {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "no-store, must-revalidate",
          },
        });
      }
    }

    // 3. Relative asset in public/
    const rel = target.replace(/^\/+/, "");
    const resolved = path.resolve(process.cwd(), "public", rel);
    const publicRoot = path.resolve(process.cwd(), "public");
    if (resolved.startsWith(publicRoot)) {
      const fileBytes = await fs.readFile(resolved);
      const ext = path.extname(resolved).toLowerCase();
      return new NextResponse(fileBytes, {
        status: 200,
        headers: {
          "Content-Type": MIME_BY_EXT[ext] || "image/png",
          "Cache-Control": "no-store, must-revalidate",
        },
      });
    }
  } catch {
    // Fall back safely to default local brand logo
  }

  try {
    return await readFallbackLogo();
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
