export function messageFrom(err: unknown): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: unknown }).data;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object" && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message;
    }
  }
  if (err instanceof Error && err.message.trim()) {
    const uncaught = err.message.match(/Uncaught (?:Convex)?Error:\s*(.+)/);
    if (uncaught?.[1]) return uncaught[1].split("\n")[0]!.trim();
    const cleaned = err.message
      .replace(/^\[CONVEX[^\]]*\]\s*/g, "")
      .replace(/\[Request ID:[^\]]*\]\s*/g, "")
      .replace(/\bServer Error\b/gi, "")
      .trim();
    if (cleaned) return cleaned;
  }
  return "Something went wrong. Please try again.";
}
