import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Panel({
  title,
  subtitle,
  children,
  className,
  actions
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/5 bg-slate-900/50 shadow-xl shadow-black/40 backdrop-blur",
        className
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b border-white/5 px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
        </div>
        {actions}
      </header>
      <div className="px-6 pb-6 pt-5 text-sm text-slate-200">{children}</div>
    </section>
  );
}
