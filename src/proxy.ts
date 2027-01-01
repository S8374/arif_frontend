import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/backend-url";

const AUTH_PAGES = ["/login", "/sign-in"];
const PROTECTED_USER_PAGES = ["/account", "/dashboard"];
const PROTECTED_ADMIN_PAGES = ["/admin"];

function applyNoCache(response: NextResponse) {
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private",
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

type ProxySessionCheck =
  | {
      status: "authenticated";
      user: { id: string; role: "admin" | "user" };
      setCookies: string[];
    }
  | { status: "unauthorized" }
  | { status: "transient_error" };

async function probeSession(
  backendBase: string,
  token: string,
): Promise<{ outcome: ProxySessionCheck; retry: boolean }> {
  try {
    const res = await fetch(`${backendBase}/auth/v1/me?lite=1`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `smri_token=${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (res.status === 401 || res.status === 403) {
      return { outcome: { status: "unauthorized" }, retry: false };
    }

    if (!res.ok) {
      return {
        outcome: { status: "transient_error" },
        retry: res.status >= 500,
      };
    }

    const headersAny = res.headers as unknown as {
      getSetCookie?: () => string[];
    };
    const setCookies = headersAny.getSetCookie
      ? headersAny.getSetCookie()
      : res.headers.get("set-cookie")
        ? [res.headers.get("set-cookie") as string]
        : [];

    const json = await res.json();
    if (json?.data?.authenticated && json?.data?.user) {
      return {
        outcome: {
          status: "authenticated",
          user: json.data.user as { id: string; role: "admin" | "user" },
          setCookies,
        },
        retry: false,
      };
    }

    if (json?.data?.authenticated === false) {
      return { outcome: { status: "unauthorized" }, retry: false };
    }

    return { outcome: { status: "transient_error" }, retry: true };
  } catch {
    return { outcome: { status: "transient_error" }, retry: true };
  }
}

async function resolveSession(token: string): Promise<ProxySessionCheck> {
  const backendBase = getBackendBaseUrl();
  const first = await probeSession(backendBase, token);
  if (!first.retry) return first.outcome;

  await new Promise((r) => setTimeout(r, 350));
  const second = await probeSession(backendBase, token);
  return second.outcome;
}

function forwardSetCookies(res: NextResponse, setCookies: string[]) {
  for (const sc of setCookies) {
    if (sc) {
      res.headers.append("set-cookie", sc);
    }
  }
  return res;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("smri_token")?.value;

  const isAuthPage = AUTH_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const isAdminPage = PROTECTED_ADMIN_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const isUserPage = PROTECTED_USER_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (!token) {
    if (isAdminPage || isUserPage) {
      const loginUrl = new URL("/login", request.url);
      return applyNoCache(NextResponse.redirect(loginUrl));
    }
    return applyNoCache(NextResponse.next());
  }

  const check = await resolveSession(token);

  if (check.status === "transient_error") {
    // Do NOT delete valid auth cookies or force logout when backend is cold-starting
    return applyNoCache(NextResponse.next());
  }

  if (check.status === "unauthorized") {
    if (isAdminPage || isUserPage) {
      const resp = NextResponse.redirect(new URL("/login", request.url));
      resp.cookies.delete("smri_token");
      return applyNoCache(resp);
    }
    const resp = NextResponse.next();
    resp.cookies.delete("smri_token");
    return applyNoCache(resp);
  }

  const { user: sessionUser, setCookies } = check;

  // Authenticated users MUST NEVER go back to /login or /sign-in (Create Account)
  if (isAuthPage) {
    const target = sessionUser.role === "admin" ? "/admin" : "/account";
    return applyNoCache(
      forwardSetCookies(
        NextResponse.redirect(new URL(target, request.url)),
        setCookies,
      ),
    );
  }

  // Strictly restrict /admin to role === "admin"
  if (isAdminPage && sessionUser.role !== "admin") {
    return applyNoCache(
      forwardSetCookies(
        NextResponse.redirect(new URL("/account", request.url)),
        setCookies,
      ),
    );
  }

  // Strictly restrict Admin to Admin Dashboard only (block customer /account & /dashboard views)
  if (isUserPage && sessionUser.role === "admin") {
    return applyNoCache(
      forwardSetCookies(
        NextResponse.redirect(new URL("/admin", request.url)),
        setCookies,
      ),
    );
  }

  return applyNoCache(forwardSetCookies(NextResponse.next(), setCookies));
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/account/:path*",
    "/dashboard/:path*",
    "/login",
    "/sign-in",
  ],
};
