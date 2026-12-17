import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageCircle,
  School,
  Users,
} from "lucide-react";

import { Brand } from "@/components/semb/robot-mascot";
import { Button } from "@/components/ui/button";
import { useChatRealtime } from "@/hooks/use-chat-realtime";
import { useSignOut } from "@/hooks/use-sign-out";
import type { Me } from "@/lib/auth";
import { initials } from "@/lib/format";
import { chatOverviewQuery, teamQuery } from "@/lib/queries";

function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-[11px] leading-5 font-extrabold text-lime-foreground">
      {value > 99 ? "99+" : value}
    </span>
  );
}

export function AppShell({ me, children }: { me: Me; children: ReactNode }) {
  useChatRealtime(me.userId, me.isAdmin);
  const signOut = useSignOut();
  const overview = useQuery(chatOverviewQuery);
  const team = useQuery({ ...teamQuery, enabled: me.isAdmin });

  const unread = (overview.data ?? []).reduce((sum, c) => sum + Number(c.unread), 0);
  const pending = (team.data ?? []).filter((p) => p.status === "pending").length;

  const items = [
    { to: "/escolas", label: "Escolas", icon: School, count: 0 },
    { to: "/painel", label: "Painel", icon: LayoutDashboard, count: 0 },
    { to: "/avisos", label: "Avisos", icon: Megaphone, count: 0 },
    { to: "/chat", label: "Chat", icon: MessageCircle, count: unread },
    ...(me.isAdmin ? [{ to: "/equipe", label: "Equipe", icon: Users, count: pending }] : []),
  ] as const;

  const roleLabel = me.isOwner ? "Proprietária" : me.isAdmin ? "Coordenação" : "Instrutor(a)";

  return (
    <div className="min-h-dvh bg-background md:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-sidebar p-4 text-sidebar-foreground md:flex">
        <Brand className="px-2 py-3" />
        <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="Principal">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground"
            >
              <item.icon className="size-5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <Count value={item.count} />
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-extrabold text-sidebar-primary-foreground">
            {initials(me.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{me.fullName}</p>
            <p className="truncate text-xs text-sidebar-foreground/70">{roleLabel}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-sidebar-foreground hover:bg-sidebar hover:text-sidebar-foreground"
            onClick={() => void signOut()}
            aria-label="Sair"
          >
            <LogOut />
          </Button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-sidebar px-4 text-sidebar-foreground md:hidden">
        <Brand />
        <Button
          variant="ghost"
          size="sm"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
          onClick={() => void signOut()}
        >
          <LogOut /> Sair
        </Button>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-24 sm:px-6 md:px-8 md:pt-8 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Principal"
      >
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="relative flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-bold text-muted-foreground data-[status=active]:text-primary"
          >
            <span className="relative flex h-7 w-12 items-center justify-center rounded-full transition-colors [[data-status=active]_&]:bg-cyan/40">
              <item.icon className="size-5" />
              {item.count > 0 ? (
                <span className="absolute -top-1 right-0">
                  <Count value={item.count} />
                </span>
              ) : null}
            </span>
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
