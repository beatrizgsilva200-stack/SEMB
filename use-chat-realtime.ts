import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

/** One live subscription for the signed-in user: new chat messages refresh every chat query. */
export function useChatRealtime(userId: string, isAdmin: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const base = { event: "INSERT" as const, schema: "public", table: "chat_messages" };
    // Coordinators follow every conversation; an instructor only their own.
    const options = isAdmin ? base : { ...base, filter: `instructor_id=eq.${userId}` };
    const channel = supabase
      .channel(`chat-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", options, () => {
        void queryClient.invalidateQueries({ queryKey: ["chat"] });
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient, userId, isAdmin]);
}
