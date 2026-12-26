import type { ReactNode } from "react";
import type { Theme } from "../lib/types";

export function Shell({
  children,
  publicLink = false,
  theme,
  onToggleTheme,
}: {
  children: ReactNode;
  publicLink?: boolean;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const path = window.location.pathname;
  const linkClass = (active: boolean) =>
    active ? "text-ink" : "text-muted transition-colors hover:text-ink";

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-12 w-full max-w-[576px] items-center justify-between px-4">
          <a
            href="/"
            className="text-[14px] font-semibold tracking-tight sm:text-[16px]"
          >
            notedayof
          </a>
          {publicLink ? (
            <span className="text-[12px] text-muted sm:text-[13px]">
              Birthday link
            </span>
          ) : (
            <nav className="flex items-center gap-3 text-[12px] sm:gap-4 sm:text-[13px]">
              <a href="/" className={linkClass(path === "/")}>
                Up Next
              </a>
              <a href="/inbox" className={linkClass(path === "/inbox")}>
                Inbox <span className="font-mono text-faint">03</span>
              </a>
              <a href="/settings" className={linkClass(path === "/settings")}>
                Settings
              </a>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle light and dark mode"
                className="rounded-full bg-field px-2.5 py-0.5 font-mono text-[11px] text-muted transition duration-150 hover:scale-[1.04] hover:text-ink sm:text-[12px]"
              >
                {theme === "dark" ? "☀ Light" : "☾ Dark"}
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="animate-fade mx-auto w-full max-w-[576px] flex-1 px-4 pb-10 pt-7 sm:pt-8">
        {children}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[576px] items-center justify-between px-4 py-3 text-[11px] text-faint sm:text-[12px]">
          <span>notedayof</span>
          <span className="font-mono">Dates worth keeping.</span>
        </div>
      </footer>
    </div>
  );
}

export function Stub({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <>
      <p className="font-mono text-[11px] uppercase tracking-wider text-faint sm:text-[12px]">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-pixel text-[32px] leading-[1.05] tracking-tight sm:text-[44px]">
        {title}
      </h1>
      <p className="mt-2 text-[13px] text-muted sm:text-[14px]">{subtitle}</p>
      <p className="mt-6 border-t border-line pt-3 font-mono text-[11px] text-faint sm:text-[12px]">
        Stub — coming in a later slice.
      </p>
    </>
  );
}
