import { getBackendBaseUrl } from "@/lib/backend-url";

const config = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "/api/backend",
  backendUrl: getBackendBaseUrl(),
};

export default config;
