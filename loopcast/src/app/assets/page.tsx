import Link from "next/link";

export default function Page() {
  return (
    <>
      <div className="title-row">
        <div>
          <h1>Assets</h1>
          <p className="sub">No posts yet. Posts are written from the channel plan, core trio first.</p>
        </div>
        <Link href="/channels" className="btn">
          Back to channels
        </Link>
      </div>
      <p className="empty">No posts yet. Posts are written from the channel plan, core trio first.</p>
    </>
  );
}
