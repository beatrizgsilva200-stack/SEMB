import { describe, expect, it } from "vitest";

import { canDeletePlan, canInstructorEdit, canReview, statusAfterSave } from "@/lib/plans";

describe("lesson plan rules", () => {
  it("lets instructors edit only drafts and plans with requested changes", () => {
    expect(canInstructorEdit("rascunho")).toBe(true);
    expect(canInstructorEdit("ajustes_solicitados")).toBe(true);
    expect(canInstructorEdit("enviado")).toBe(false);
    expect(canInstructorEdit("aprovado")).toBe(false);
  });

  it("lets coordinators review only sent plans", () => {
    expect(canReview("enviado")).toBe(true);
    expect(canReview("rascunho")).toBe(false);
    expect(canReview("ajustes_solicitados")).toBe(false);
    expect(canReview("aprovado")).toBe(false);
  });

  it("resubmitting moves a plan back to Enviado, saving keeps it awaiting changes", () => {
    expect(statusAfterSave("ajustes_solicitados", true)).toBe("enviado");
    expect(statusAfterSave("ajustes_solicitados", false)).toBe("ajustes_solicitados");
    expect(statusAfterSave(undefined, false)).toBe("rascunho");
    expect(statusAfterSave("rascunho", true)).toBe("enviado");
  });
});

describe("deleting lesson plans", () => {
  const statuses = ["rascunho", "enviado", "ajustes_solicitados"] as const;

  it("lets instructors delete their own plans at any status before approval", () => {
    for (const status of statuses) {
      expect(canDeletePlan({ status, isAdmin: false, isAuthor: true })).toBe(true);
    }
  });

  it("does not let instructors delete approved plans or other people's plans", () => {
    expect(canDeletePlan({ status: "aprovado", isAdmin: false, isAuthor: true })).toBe(false);
    expect(canDeletePlan({ status: "rascunho", isAdmin: false, isAuthor: false })).toBe(false);
  });

  it("lets admins delete any plan", () => {
    for (const status of [...statuses, "aprovado"] as const) {
      expect(canDeletePlan({ status, isAdmin: true, isAuthor: false })).toBe(true);
    }
  });
});
