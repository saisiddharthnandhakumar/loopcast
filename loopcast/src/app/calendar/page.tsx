import Link from "next/link";

export default function Page() {
  return (
    <>
      <div className="title-row">
        <div>
          <h1>Calendar</h1>
          <p className="sub">Nothing to schedule yet. Only approved posts reach the calendar.</p>
        </div>
        <Link href="/channels" className="btn">
          Back to channels
        </Link>
      </div>
      <p className="empty">Nothing to schedule yet. Only approved posts reach the calendar.</p>
    </>
  );
}
