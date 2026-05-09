import axios, { type AxiosError } from "axios";
import { clearToken, getToken } from "@/lib/authSession";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const t = getToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  (err: AxiosError) => {
    if (err.response?.status === 401) clearToken();
    return Promise.reject(err);
  },
);

export type AuthResponse = { token: string; userId: string; email: string };

export const api = {
  signup(body: { email: string; password: string; displayName: string }) {
    return apiClient.post<AuthResponse>("/api/auth/signup", body).then((r) => r.data);
  },

  login(body: { email: string; password: string }) {
    return apiClient.post<AuthResponse>("/api/auth/login", body).then((r) => r.data);
  },

  getMe() {
    return apiClient.get("/api/me").then((r) => r.data);
  },

  patchPreferences(body: Partial<{
    notifyMatches: boolean;
    notifyMessages: boolean;
    messagePreviews: boolean;
    showOnDiscover: boolean;
  }>) {
    return apiClient.patch("/api/me/preferences", body).then((r) => r.data);
  },

  completeOnboarding(body: Record<string, unknown>) {
    return apiClient.post("/api/onboarding/complete", body).then((r) => r.data);
  },

  discover(filter?: string) {
    return apiClient.get("/api/discover", { params: filter ? { filter } : {} }).then((r) => r.data);
  },

  likeUser(targetUserId: string) {
    return apiClient.post<{ matched: boolean; conversationId: string | null }>(`/api/likes/${targetUserId}`).then((r) => r.data);
  },

  matches() {
    return apiClient.get<
      { userId: string; name: string; compatibility: number; photo: string; whyMatch: string; sharedTraits: string[] }[]
    >("/api/matches").then((r) => r.data);
  },

  vibeResult() {
    return apiClient
      .get<{
        label: string;
        tagline: string;
        summary: string;
        tags: string[];
        bars: { label: string; value: number; hint: string }[];
        match: string[];
      }>("/api/vibe-result")
      .then((r) => r.data);
  },

  profile(userId: string) {
    return apiClient.get(`/api/profiles/${userId}`).then((r) => r.data);
  },

  chatThreads() {
    return apiClient
      .get<
        {
          id: string;
          peerUserId: string;
          peerName: string;
          peerPhoto: string;
          peerOnline: boolean;
          lastMessage: string;
          timeLabel: string;
          unread: number;
        }[]
      >("/api/chat/threads")
      .then((r) => r.data);
  },

  messages(peerUserId: string) {
    return apiClient
      .get<{ id: string; from: "me" | "them"; text: string; time: string }[]>(`/api/chat/${peerUserId}/messages`)
      .then((r) => r.data);
  },

  sendMessage(peerUserId: string, body: string) {
    return apiClient
      .post(`/api/chat/${peerUserId}/messages`, { body })
      .then((r) => r.data);
  },

  chatSuggestions(peerUserId: string) {
    return apiClient.get<string[]>(`/api/chat/${peerUserId}/suggestions`).then((r) => r.data);
  },

  uploadPhoto(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    return apiClient
      .post<{ url: string }>("/api/uploads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
};

export function getSocketUrl(): string {
  return import.meta.env.VITE_SOCKET_URL ?? baseURL;
}
