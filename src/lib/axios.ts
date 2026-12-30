import config from "@/config";
import axios, { AxiosError, AxiosResponse } from "axios";

export const axiosInstance = axios.create({
  baseURL: config.baseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.response.use(
  function onFulfilled(response: AxiosResponse) {
    return response;
  },
  function onRejected(error: AxiosError) {
    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(
  err: unknown,
  fallback = "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন",
): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | {
          message?: string;
          error?: {
            message?: string;
            details?: { issues?: Array<{ path?: string; message?: string }> };
          };
          details?: { issues?: Array<{ path?: string; message?: string }> };
        }
      | undefined;
    const issue =
      data?.error?.details?.issues?.[0] || data?.details?.issues?.[0];
    if (issue?.message) {
      return issue.path ? `${issue.path}: ${issue.message}` : issue.message;
    }
    if (data?.message) return data.message;
    if (data?.error?.message) return data.error.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
