import type { Database } from "@/integrations/supabase/types";

export type PlanStatus = Database["public"]["Enums"]["plan_status"];
export type CommentKind = Database["public"]["Enums"]["comment_kind"];

export const PLAN_STATUSES: PlanStatus[] = ["rascunho", "enviado", "ajustes_solicitados", "aprovado"];

export const PLAN_STATUS_LABEL: Record<PlanStatus, string> = {
  rascunho: "Rascunho",
  enviado: "Enviado",
  ajustes_solicitados: "Ajustes solicitados",
  aprovado: "Aprovado",
};

export const COMMENT_KIND_LABEL: Record<CommentKind, string> = {
  comentario: "comentou",
  envio: "enviou o planejamento para revisão",
  reenvio: "reenviou o planejamento após os ajustes",
  ajustes: "solicitou ajustes",
  aprovacao: "aprovou o planejamento",
};

export function isPlanStatus(value: string): value is PlanStatus {
  return (PLAN_STATUSES as string[]).includes(value);
}

/** Instructors edit only drafts and plans sent back for changes. */
export function canInstructorEdit(status: PlanStatus): boolean {
  return status === "rascunho" || status === "ajustes_solicitados";
}

/** Coordinators review only plans that were sent. */
export function canReview(status: PlanStatus): boolean {
  return status === "enviado";
}

/** Status a plan gets when the instructor saves it, with or without sending. */
export function statusAfterSave(current: PlanStatus | undefined, send: boolean): PlanStatus {
  if (send) return "enviado";
  return current === "ajustes_solicitados" ? "ajustes_solicitados" : "rascunho";
}

/** Instructors delete their own plans until approval; coordinators delete any plan. */
export function canDeletePlan(p: { status: PlanStatus; isAdmin: boolean; isAuthor: boolean }): boolean {
  if (p.isAdmin) return true;
  return p.isAuthor && p.status !== "aprovado";
}

/** Month of a date-only value, as YYYY-MM. */
export function monthKey(date: string): string {
  return date.slice(0, 7);
}

/** "2026-03" becomes "março de 2026". */
export function monthLabel(key: string): string {
  return new Date(`${key}-01T12:00:00`).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}
