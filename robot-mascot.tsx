import { cn } from "@/lib/utils";

/** SEMB's small robot mascot. Colours come from the design tokens. */
export function RobotMascot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-10", className)} role="img" aria-label="Robô do SEMB">
      <line x1="32" y1="9" x2="32" y2="17" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="7" r="4.5" fill="var(--lime)" />
      <rect x="4" y="27" width="7" height="14" rx="3.5" fill="var(--lime)" />
      <rect x="53" y="27" width="7" height="14" rx="3.5" fill="var(--lime)" />
      <rect x="9" y="16" width="46" height="38" rx="13" fill="var(--cyan)" />
      <rect x="15" y="23" width="34" height="18" rx="9" fill="var(--primary)" />
      <circle cx="25" cy="32" r="4" fill="var(--cyan)" />
      <circle cx="39" cy="32" r="4" fill="var(--cyan)" />
      <circle cx="26.2" cy="30.8" r="1.3" fill="var(--primary-foreground)" />
      <circle cx="40.2" cy="30.8" r="1.3" fill="var(--primary-foreground)" />
      <path d="M26 46.5q6 3.5 12 0" fill="none" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <RobotMascot className="size-9" />
      <span className="font-display text-xl font-bold tracking-tight">SEMB</span>
    </span>
  );
}
