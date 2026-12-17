import type { ReactNode } from "react";
import { Bell, ClipboardList, MessageCircle } from "lucide-react";

import { RobotMascot } from "@/components/semb/robot-mascot";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.05fr_1fr]">
      <div className="relative overflow-hidden bg-primary px-6 pt-10 pb-12 text-primary-foreground sm:px-10 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-16">
        <div
          aria-hidden
          className="absolute -top-20 -right-16 size-64 rounded-full bg-cyan/25 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-24 -left-10 size-64 rounded-full bg-lime/20 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-lg">
          <div className="flex items-center gap-3">
            <RobotMascot className="size-14 lg:size-20" />
            <span className="font-display text-3xl font-bold tracking-tight lg:text-4xl">SEMB</span>
          </div>
          <h1 className="mt-6 text-3xl leading-tight font-bold text-balance sm:text-4xl lg:mt-10 lg:text-5xl">
            Planejamentos, avisos e dúvidas em{" "}
            <span className="text-lime">um só lugar</span>
          </h1>
          <ul className="mt-8 hidden gap-3 text-sm font-semibold text-primary-foreground/85 lg:grid">
            <li className="flex items-center gap-3">
              <ClipboardList className="size-5 text-cyan" /> Planejamentos de aula com revisão da
              coordenação
            </li>
            <li className="flex items-center gap-3">
              <Bell className="size-5 text-cyan" /> Mural de avisos por escola
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="size-5 text-cyan" /> Chat direto com a coordenação
            </li>
          </ul>
        </div>
      </div>
      <div className="-mt-6 flex items-start justify-center rounded-t-3xl bg-background px-4 pt-8 pb-12 sm:px-6 lg:mt-0 lg:items-center lg:rounded-none lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
