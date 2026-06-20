import { Link, useLocation } from "react-router-dom";
import Header from "../Header";

export default function AppLayout({
  title,
  subtitle,
  actionLabel,
  actionTo,
  secondaryAction,
  theme,
  setTheme,
  children,
}) {
  const location = useLocation();
  const hidePageHeading = location.pathname.startsWith("/problem/");

  return (
    <div className="min-h-screen">
      <div className="page-frame">
        <Header theme={theme} setTheme={setTheme} />

        {!hidePageHeading ? (
          <section className="flex flex-wrap items-start justify-between gap-4 px-2 pb-2 pt-2">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{subtitle}</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              {secondaryAction}
              {actionLabel && actionTo ? (
                <Link
                  to={actionTo}
                  className="inline-flex h-11 items-center justify-center rounded-2xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(124,58,237,0.32)] transition hover:bg-violet-500"
                >
                  {actionLabel}
                </Link>
              ) : null}
            </div>
          </section>
        ) : null}

        <main className="pb-8">{children}</main>
      </div>
    </div>
  );
}
