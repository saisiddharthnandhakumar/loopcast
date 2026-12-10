import Link from "next/link";
import { Mark } from "@/components/shell";

export default function NotFound() {
  return (
    <main className="standalone">
      <div className="standalone-card">
        <span className="wordmark" style={{ padding: 0 }}>
          <Mark />
          Loopcast
        </span>
        <h1>Page not found</h1>
        <p className="sub">The link may be from an older campaign. A new brief or a reset replaces the campaign, its posts and its short links.</p>
        <Link href="/" className="btn primary" style={{ justifySelf: "start" }}>
          Go to the studio
        </Link>
      </div>
    </main>
  );
}
