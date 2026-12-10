import Link from "next/link";

export default function Page() {
  return (
    <>
      <div className="title-row">
        <div>
          <h1>Results</h1>
          <p className="sub">No tracked links yet. Each approved post gets its own short link.</p>
        </div>
        <Link href="/channels" className="btn">
          Back to channels
        </Link>
      </div>
      <p className="empty">No tracked links yet. Each approved post gets its own short link.</p>
    </>
  );
}
