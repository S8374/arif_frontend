import { cache } from "react";
import { cookies } from "next/headers";

export interface ServerSessionUser {
  id: string;
  email: string;
  role: "admin" | "user";
  name: string;
  phone?: string | null;
}

export type ServerSessionResult =
  | { status: "authenticated"; user: ServerSessionUser }
  | { status: "unauthorized"; user: null }
  | { status: "transient_error"; user: null };

async function probeAuthMe(
  backendBase: string,
  token: string,
): Promise<{ result: ServerSessionResult; shouldRetry: boolean }> {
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
      return {
        result: { status: "unauthorized", user: null },
        shouldRetry: false,
      };
    }

    if (!res.ok) {
      return {
        result: { status: "transient_error", user: null },
        shouldRetry: res.status >= 500,
      };
    }

    const json = await res.json();
    if (json?.data?.authenticated && json?.data?.user) {
      return {
        result: {
          status: "authenticated",
          user: json.data.user as ServerSessionUser,
        },
        shouldRetry: false,
      };
    }

    if (json?.data?.authenticated === false) {
      return {
        result: { status: "unauthorized", user: null },
        shouldRetry: false,
      };
    }

    return {
      result: { status: "transient_error", user: null },
      shouldRetry: true,
    };
  } catch {
    return {
      result: { status: "transient_error", user: null },
      shouldRetry: true,
    };
  }
}

export const resolveServerSessionResult = cache(
  async (): Promise<ServerSessionResult> => {
    const cookieStore = await cookies();
    const token = cookieStore.get("smri_token")?.value;
    if (!token) {
      return { status: "unauthorized", user: null };
    }

    const { getBackendBaseUrl } = await import("@/lib/backend-url");
    const backendBase = getBackendBaseUrl();

    const first = await probeAuthMe(backendBase, token);
    if (!first.shouldRetry) {
      return first.result;
    }

    await new Promise((r) => setTimeout(r, 350));
    const second = await probeAuthMe(backendBase, token);
    return second.result;
  },
);

export async function getServerSessionUser(): Promise<ServerSessionUser | null> {
  const res = await resolveServerSessionResult();
  return res.status === "authenticated" ? res.user : null;
}
