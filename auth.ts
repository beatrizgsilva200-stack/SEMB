import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];
export type UserStatus = Database["public"]["Enums"]["user_status"];

export type Me = {
  userId: string;
  email: string;
  fullName: string;
  status: UserStatus;
  /** Role flags are true only while the account is active. The database enforces the same rules. */
  isAdmin: boolean;
  isOwner: boolean;
  isInstructor: boolean;
};

export const meQuery = queryOptions({
  queryKey: ["me"],
  staleTime: 30_000,
  queryFn: async (): Promise<Me | null> => {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return null;
    const [profile, roles] = await Promise.all([
      supabase.from("profiles").select("full_name,email,status").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    if (profile.error) throw profile.error;
    if (roles.error) throw roles.error;
    const status: UserStatus = profile.data?.status ?? "pending";
    const active = status === "active";
    const has = (role: AppRole) => active && roles.data.some((r) => r.role === role);
    return {
      userId: user.id,
      email: user.email ?? profile.data?.email ?? "",
      fullName: profile.data?.full_name || user.email || "",
      status,
      isAdmin: has("admin"),
      isOwner: has("owner"),
      isInstructor: has("instructor"),
    };
  },
});
