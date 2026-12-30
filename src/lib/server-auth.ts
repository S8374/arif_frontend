import { cookies } from "next/headers";

export interface ServerSessionUser {
  id: string;
  email: string;
  role: "admin" | "user";
  name: string;
  phone?: string | null;
}

export async function getServerSessionUser(): Promise<ServerSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("smri_token")?.value;
  if (!token) return null;

  const { getBackendBaseUrl } = await import("@/lib/backend-url");
  const backendBase = getBackendBaseUrl();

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
      return json.data.user as ServerSessionUser;
    }
    return null;
  } catch {
    return null;
  }
}
