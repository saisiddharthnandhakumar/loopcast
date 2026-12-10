"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { DemoControls } from "./demo-controls";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const NAV = [
  { href: "/brief", label: "Brief", icon: icon("M4 2.5h5.5L12 5v8.5H4zM9.5 2.5V5H12M6 8h4M6 10.5h4") },
  { href: "/channels", label: "Channels", icon: icon("M2.5 4h11M2.5 8h7M2.5 12h4M12 10l2 2-2 2") },
  { href: "/assets", label: "Assets", icon: icon("M2.5 3.5h11v9h-11zM2.5 6.5h11M5 9h3") },
  { href: "/calendar", label: "Calendar", icon: icon("M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3") },
  { href: "/results", label: "Results", icon: icon("M3 13V8M6.5 13V4M10 13V9.5M13.5 13V6") },
];

/** The Loopcast mark: an open loop whose end becomes an arrow back to its start. */
export function Mark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M17.5 7.2A7 7 0 1 0 19 12" stroke="#1b6c80" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19 6.2v4.6h-4.6" stroke="#1b6c80" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.4" fill="#131416" />
    </svg>
  );
}

export function Shell({ children, scope, counts }: { children: ReactNode; scope: ReactNode; counts?: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="frame">
      <aside className={`sidebar${open ? " open" : ""}`} aria-label="Main">
        <div className="wordmark">
          <Mark />
          Loopcast
          <button type="button" className="btn ghost close-menu" style={{ marginLeft: "auto" }} onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Campaign steps" style={{ display: "grid", gap: 2 }}>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="nav-item"
              onClick={() => setOpen(false)}
              aria-current={pathname.startsWith(n.href) ? "page" : undefined}
            >
              {n.icon}
              {n.label}
              {n.href === "/assets" ? counts : null}
            </Link>
          ))}
        </nav>
        <DemoControls onDone={() => setOpen(false)} />
        <div className="bottom">
          Brand and audiences come from company.md and icp.md. Publishing is simulated in the pilot. <Link href="/how-it-works" className="card-link">How it works</Link>
        </div>
      </aside>
      <div className="frame-main">
        <header className="topbar">
          <button
            type="button"
            className="btn ghost menu-toggle"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" strokeLinecap="round" />
            </svg>
          </button>
          {scope}
        </header>
        <main className="sheet" id="main">
          {children}
        </main>
      </div>
    </div>
  );
}
