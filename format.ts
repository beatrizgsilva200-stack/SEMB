/** Formats a date-only value (YYYY-MM-DD) without timezone drift. */
export function fmtDate(value: string): string {
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR");
}

export function fmtDateTime(value: string): string {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function fmtTime(value: string): string {
  return new Date(value).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/** Turns a backend error into a message that is safe to show, in Portuguese. */
export function errMsg(error: unknown, fallback = "Algo deu errado. Tente novamente."): string {
  if (error != null && typeof error === "object") {
    const code = "code" in error ? error.code : undefined;
    const message = "message" in error ? error.message : undefined;
    // P0001 = messages our own database rules raise, already written in Portuguese.
    if (code === "P0001" && typeof message === "string") return message;
    if (code === "42501") return "Você não tem permissão para fazer isso.";
    if (error instanceof LocalError) return error.message;
  }
  return fallback;
}

/** An error whose message is written for the user. */
export class LocalError extends Error {}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Formats the local day of a full timestamp. */
export function fmtDay(value: string): string {
  return new Date(value).toLocaleDateString("pt-BR");
}
