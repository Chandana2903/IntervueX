import { UserButton, useUser } from "@clerk/react";
import { NavLink } from "react-router-dom";
import { cn } from "../lib/utils";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/create-session", label: "Create Session" },
  { to: "/problems", label: "Problems" },
];

export default function AppSidebar() {
  const { user } = useUser();

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200/70 bg-white/90 px-5 py-6 backdrop-blur dark:flex dark:border-white/10 dark:bg-slate-950/85">
      <NavLink to="/dashboard" className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-lg font-semibold text-white shadow-lg shadow-violet-600/25">
          IX
        </div>
        <div>
          <div className="text-xl font-semibold text-slate-900 dark:text-slate-50">IntervueX</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Interview operating system</div>
        </div>
      </NavLink>

      <nav className="space-y-2">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-3xl border border-slate-200/80 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-3">
          <div className="rounded-full border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-slate-900">
            <UserButton afterSignOutUrl="/" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user?.fullName || user?.username || "Interviewer"}
            </div>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.primaryEmailAddress?.emailAddress || "Signed in"}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
