import { UserButton } from "@clerk/react";
import { Link } from "react-router-dom";
import { cn } from "../lib/utils";

export default function AppTopbar({
  title,
  subtitle,
  actionLabel,
  actionTo,
  secondaryAction,
}) {
  return (
    <header className="sticky top-0 z-30 flex items-start justify-between gap-4 border-b border-slate-200/70 bg-slate-100/95 px-4 py-4 backdrop-blur dark:border-white/10 dark:bg-slate-950/95 sm:px-8">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{subtitle}</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950 dark:text-slate-50">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {secondaryAction}
        {actionLabel && actionTo ? (
          <Link
            to={actionTo}
            className={cn(
              "inline-flex h-11 items-center rounded-2xl bg-violet-600 px-4 text-sm font-medium text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:bg-violet-500"
            )}
          >
            {actionLabel}
          </Link>
        ) : null}
        <div className="rounded-full border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-slate-900">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  );
}
