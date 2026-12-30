import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/backend-url";

const BACKEND_BASE = getBackendBaseUrl();

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await context.params;
    const joinedPath = Array.isArray(path) ? path.join("/") : "";
    const targetUrl = `${BACKEND_BASE}/${joinedPath}${req.nextUrl.search}`;

    const outgoingHeaders = new Headers();
    const forwardHeaderNames = [
      "cookie",
      "authorization",
      "content-type",
      "accept",
      "x-device-id",
      "user-agent",
    ];
    for (const h of forwardHeaderNames) {
      const val = req.headers.get(h);
      if (val) outgoingHeaders.set(h, val);
    }

    const clientIp = req.headers.get("x-forwarded-for");
    if (clientIp) {
      outgoingHeaders.set("x-forwarded-for", clientIp);
    }

    const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
    const bodyBuffer = hasBody ? await req.arrayBuffer() : undefined;

    const backendResponse = await fetch(targetUrl, {
      method: req.method,
      headers: outgoingHeaders,
      body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    const contentType = backendResponse.headers.get("content-type");
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }

    // Forward every Set-Cookie header so HTTP-only cookies work identically on localhost:3000
    const headersAny = backendResponse.headers as unknown as {
      getSetCookie?: () => string[];
    };
    const setCookies = headersAny.getSetCookie
      ? headersAny.getSetCookie()
      : [];
    if (setCookies.length > 0) {
      for (const sc of setCookies) {
        responseHeaders.append("set-cookie", sc);
      }
    } else {
      const singleCookie = backendResponse.headers.get("set-cookie");
      if (singleCookie) {
        responseHeaders.set("set-cookie", singleCookie);
      }
    }

    const cacheControl = backendResponse.headers.get("cache-control");
    const isCacheablePublic =
      setCookies.length === 0 &&
      (joinedPath.startsWith("store/v1/media/") ||
        joinedPath === "store/v1/public-bootstrap" ||
        joinedPath === "store/v1/site-config");
    if (cacheControl && isCacheablePublic) {
      responseHeaders.set("cache-control", cacheControl);
    }

    const payload = await backendResponse.arrayBuffer();
    return new NextResponse(payload, {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "ব্যাকএন্ড সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি",
        error: error instanceof Error ? error.message : "Proxy Error",
      },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
