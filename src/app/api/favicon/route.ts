import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getServerSiteConfig } from "@/lib/server-site-config";

export const dynamic = "force-dynamic";

function resolveCacheHeader(req: NextRequest) {
  return req.nextUrl.searchParams.has("v")
    ? "public, max-age=31536000, s-maxage=31536000, immutable"
    : "public, max-age=60, s-maxage=60, stale-while-revalidate=300";
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

async function readFallbackLogo(cacheControl: string) {
  const fallbackPath = path.join(process.cwd(), "public", "brand-logo.png");
  const bytes = await fs.readFile(fallbackPath);
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": cacheControl,
    },
  });
}

export async function GET(req: NextRequest) {
  const cacheControl = resolveCacheHeader(req);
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
          "Cache-Control": cacheControl,
        },
      });
    }

    // 2. Uploaded backend media asset or external image URL
    if (target.startsWith("/api/backend/") || /^https?:\/\//i.test(target)) {
      const { getBackendBaseUrl } = await import("@/lib/backend-url");
      const resolvedUrl = target.startsWith("/api/backend/")
        ? `${getBackendBaseUrl()}/${target.replace(/^\/api\/backend\//, "")}`
        : target;
      const remoteRes = await fetch(resolvedUrl, {
        next: { revalidate: 300 },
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
            "Cache-Control": cacheControl,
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
          "Cache-Control": cacheControl,
        },
      });
    }
  } catch {
    // Fall back safely to default local brand logo
  }

  try {
    return await readFallbackLogo(cacheControl);
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
