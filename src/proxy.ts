import { NextRequest, NextResponse } from "next/server";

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

async function resolveSession(token: string) {
  const backendBase =
    process.env.BACKEND_URL?.replace(/\/+$/, "") || "http://127.0.0.1:3030";
  try {
    const res = await fetch(`${backendBase}/auth/v1/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `smri_token=${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.data?.authenticated && json?.data?.user) {
      return json.data.user as { id: string; role: "admin" | "user" };
    }
    return null;
  } catch {
    return null;
  }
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

  const sessionUser = await resolveSession(token);

  if (!sessionUser) {
    if (isAdminPage || isUserPage) {
      const resp = NextResponse.redirect(new URL("/login", request.url));
      resp.cookies.delete("smri_token");
      return applyNoCache(resp);
    }
    const resp = NextResponse.next();
    resp.cookies.delete("smri_token");
    return applyNoCache(resp);
  }

  // Authenticated users MUST NEVER go back to /login or /sign-in (Create Account)
  if (isAuthPage) {
    const target = sessionUser.role === "admin" ? "/admin" : "/account";
    return applyNoCache(NextResponse.redirect(new URL(target, request.url)));
  }

  // Strictly restrict /admin to role === "admin"
  if (isAdminPage && sessionUser.role !== "admin") {
    return applyNoCache(NextResponse.redirect(new URL("/account", request.url)));
  }

  // Strictly restrict Admin to Admin Dashboard only (block customer /account & /dashboard views)
  if (isUserPage && sessionUser.role === "admin") {
    return applyNoCache(NextResponse.redirect(new URL("/admin", request.url)));
  }

  return applyNoCache(NextResponse.next());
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
