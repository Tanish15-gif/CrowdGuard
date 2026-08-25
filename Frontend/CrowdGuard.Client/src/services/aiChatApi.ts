// src/services/aiChatApi.ts
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export async function askGroq(
  message: string,
  context: unknown,
): Promise<string> {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      contextJson: JSON.stringify(context),
    }),
  });
  if (!res.ok) throw new Error("AI backend unavailable");
  const data = await res.json();
  return data.reply as string;
}
