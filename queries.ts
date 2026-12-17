import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

export const ATTACHMENTS_BUCKET = "plan-attachments";

export const schoolsQuery = queryOptions({
  queryKey: ["schools"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("schools")
      .select("id,name,archived,created_at")
      .order("name");
    if (error) throw error;
    return data;
  },
});

/** Every plan the signed-in user may see, newest lesson first. Plans in the trash are left out. */
export const plansQuery = queryOptions({
  queryKey: ["plans"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("lesson_plans")
      .select(
        "id,title,class_name,lesson_date,status,updated_at,submitted_at,instructor_id,school_id,school:schools(name),instructor:profiles!lesson_plans_instructor_id_fkey(full_name)",
      )
      .is("deleted_at", null)
      .order("lesson_date", { ascending: false })
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const planQuery = (id: string) =>
  queryOptions({
    queryKey: ["plan", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_plans")
        .select(
          "id,title,class_name,lesson_date,status,objectives,materials,activities,attachment_path,attachment_name,updated_at,submitted_at,instructor_id,school_id,school:schools(name),instructor:profiles!lesson_plans_instructor_id_fkey(full_name)",
        )
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

/** Deleted plans of one school. Only coordinators can read them. */
export const trashQuery = (schoolId: string) =>
  queryOptions({
    queryKey: ["plans", "trash", schoolId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_plans")
        .select(
          "id,title,class_name,lesson_date,status,deleted_at,attachment_path,instructor:profiles!lesson_plans_instructor_id_fkey(full_name)",
        )
        .eq("school_id", schoolId)
        .not("deleted_at", "is", null)
        .order("deleted_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const planCommentsQuery = (planId: string) =>
  queryOptions({
    queryKey: ["plan-comments", planId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plan_comments")
        .select("id,kind,body,created_at,author_id,author:profiles(full_name)")
        .eq("plan_id", planId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

/** Coordination feedback on the signed-in instructor's plans. */
export const feedbackQuery = (userId: string) =>
  queryOptions({
    queryKey: ["plans", "feedback", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plan_comments")
        .select("id,kind,body,created_at,plan:lesson_plans(id,title,school_id),author:profiles(full_name)")
        .neq("author_id", userId)
        .in("kind", ["comentario", "ajustes", "aprovacao"])
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

export const noticesQuery = queryOptions({
  queryKey: ["notices"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("notices")
      .select("id,title,body,important,school_id,created_at,updated_at,school:schools(name)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const teamQuery = queryOptions({
  queryKey: ["team"],
  queryFn: async () => {
    const [profiles, roles] = await Promise.all([
      supabase
        .from("profiles")
        .select("id,full_name,email,status,created_at")
        .order("full_name"),
      supabase.from("user_roles").select("user_id,role"),
    ]);
    if (profiles.error) throw profiles.error;
    if (roles.error) throw roles.error;
    return profiles.data.map((p) => {
      const mine = roles.data.filter((r) => r.user_id === p.id).map((r) => r.role);
      return { ...p, isOwner: mine.includes("owner"), isAdmin: mine.includes("admin") };
    });
  },
});

export const inviteLinksQuery = queryOptions({
  queryKey: ["invite-links"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("invite_links")
      .select("id,kind,token,active,expires_at,used_at,created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const chatOverviewQuery = queryOptions({
  queryKey: ["chat", "overview"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("chat_overview");
    if (error) throw error;
    return data;
  },
});

export const chatMessagesQuery = (instructorId: string) =>
  queryOptions({
    queryKey: ["chat", "messages", instructorId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("id,body,created_at,sender_id,sender:profiles!chat_messages_sender_id_fkey(full_name)")
        .eq("instructor_id", instructorId)
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw error;
      return [...data].reverse();
    },
  });
