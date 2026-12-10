"use client";

import { safe } from "@/lib/safe-action";
import Link from "next/link";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { movePost, movePostToDay, publishSimulated, resetToSuggested, scheduleSuggested, unschedulePost } from "@/app/calendar-actions";
import type { ActionResult } from "@/app/post-actions";

export interface CalDay {
  day: number;
  label: string;
}

export interface CalItem {
  postId: string;
  channelLabel: string;
  audience: string;
  coreTrio: boolean;
  published: boolean;
  publishedLabel: string | null;
  day: number;
  atMs: number;
  timeIst: string;
  whenIst: string;
  nextDay: boolean;
  audienceTime: string | null;
  audienceZone: string;
  reason: string;
  moved: boolean;
  suggestedLabel: string;
  hook: string;
  utmContent: string | null;
}

export interface Pending {
  postId: string;
  channelLabel: string;
  audience: string;
  suggestion: string;
  reason: string;
}

function useRun() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      setError(null);
      const r = await safe(fn);
      if (!r.ok) setError(r.error ?? "Something went wrong.");
    });
  return { pending, error, run };
}

export function ReadyTray({ items }: { items: Pending[] }) {
  const { pending, error, run } = useRun();
  return (
    <section className="panel" aria-labelledby="ready-h" style={{ marginBottom: "var(--gap)" }}>
      <header>
        <h2 id="ready-h">Approved, not on the calendar</h2>
        <button type="button" className="btn primary" disabled={pending} onClick={() => run(() => scheduleSuggested())}>
          {pending ? "Scheduling…" : items.length === 1 ? "Schedule at the suggested time" : `Schedule all ${items.length} at suggested times`}
        </button>
      </header>
      {error ? (
        <p className="error-box" role="alert" style={{ marginBottom: 12 }}>
          {error}
        </p>
      ) : null}
      <div className="rows">
        {items.map((p) => (
          <div key={p.postId} className="row ready-row">
            <div>
              <p className="font-medium">{p.channelLabel}</p>
              <p className="sub-line">{p.audience}</p>
            </div>
            <div>
              <p>
                Suggested: <span className="num">{p.suggestion}</span>
              </p>
              <p className="sub-line">{p.reason}</p>
            </div>
            <button type="button" className="btn" disabled={pending} onClick={() => run(() => scheduleSuggested([p.postId]))}>
              Schedule
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Detail({ item, days }: { item: CalItem; days: CalDay[] }) {
  const { pending, error, run } = useRun();
  const [day, setDay] = useState(item.day);
  const [time, setTime] = useState(item.timeIst);
  const changed = day !== item.day || time !== item.timeIst;
  return (
    <section className="panel cal-detail" aria-labelledby="detail-h">
      <header>
        <div>
          <h2 id="detail-h">
            {item.channelLabel}
            {item.coreTrio ? <span className="pill accent" style={{ marginLeft: 8 }}>Core trio</span> : null}
          </h2>
          <p className="sub-line">{item.audience}</p>
        </div>
        {item.published ? <span className="pill">Simulated: published</span> : <span className="pill pos">Scheduled</span>}
      </header>
      {error ? (
        <p className="error-box" role="alert" style={{ marginBottom: 12 }}>
          {error}
        </p>
      ) : null}
      <div className="cal-detail-grid">
        <div>
          <dl className="kv">
            <dt>Goes out</dt>
            <dd>
              <span className="num">{item.whenIst}</span>
            </dd>
            <dt>Their time</dt>
            <dd>{item.audienceTime ? `${item.audienceTime} · ${item.audienceZone}` : "Same as IST"}</dd>
            <dt>Suggested</dt>
            <dd>
              {item.suggestedLabel}
              {item.moved ? <span className="pill" style={{ marginLeft: 6 }}>Moved</span> : null}
            </dd>
            <dt>Hook</dt>
            <dd>{item.hook}</dd>
            <dt>Tracking</dt>
            <dd className="mono">{item.utmContent ?? "No link"}</dd>
          </dl>
          <p className="why">
            <span className="font-medium">Why this slot: </span>
            {item.reason}
          </p>
        </div>
        <div className="cal-actions">
          {item.published ? (
            <p className="notice">
              Simulated: published {item.publishedLabel}. No platform was called; the record stays for tracking.
            </p>
          ) : (
            <>
              <form
                className="move-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() => movePost(item.postId, day, time));
                }}
              >
                <div className="field">
                  <label htmlFor="move-day">Day</label>
                  <select id="move-day" className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                    {days.map((d) => (
                      <option key={d.day} value={d.day}>
                        Day {d.day} · {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="move-time">Time (IST)</label>
                  <input id="move-time" className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
                </div>
                <button type="submit" className="btn" disabled={pending || !changed}>
                  Move
                </button>
              </form>
              <div className="decide-actions">
                <button type="button" className="btn primary" disabled={pending} onClick={() => run(() => publishSimulated(item.postId))}>
                  Publish (simulated)
                </button>
                {item.moved ? (
                  <button type="button" className="btn" disabled={pending} onClick={() => run(() => resetToSuggested(item.postId))}>
                    Back to suggested time
                  </button>
                ) : null}
                <button type="button" className="btn ghost" disabled={pending} onClick={() => run(() => unschedulePost(item.postId))}>
                  Remove from calendar
                </button>
              </div>
              <p className="sub-line">Publish records the post as “Simulated: published”. Nothing is sent to LinkedIn, email, YouTube or Instagram.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function CalendarBoard({ days, items }: { days: CalDay[]; items: CalItem[] }) {
  const [selected, setSelected] = useState<string | null>(items[0]?.postId ?? null);
  const [over, setOver] = useState<number | null>(null);
  const { error, run } = useRun();
  const [optimistic, moveLocal] = useOptimistic(items, (state, m: { postId: string; day: number }) =>
    state.map((i) => (i.postId === m.postId ? { ...i, day: m.day } : i)),
  );
  const detailRef = useRef<HTMLDivElement>(null);
  const current = optimistic.find((i) => i.postId === selected) ?? null;

  const drop = (postId: string, day: number) =>
    run(async () => {
      moveLocal({ postId, day });
      return movePostToDay(postId, day);
    });

  return (
    <>
      {error ? (
        <p className="error-box" role="alert" style={{ marginBottom: 12 }}>
          {error}
        </p>
      ) : null}
      <div className="week" role="list" aria-label="Seven-day calendar">
        {days.map((d) => {
          const dayItems = optimistic.filter((i) => i.day === d.day).sort((a, b) => a.atMs - b.atMs);
          return (
            <div
              key={d.day}
              role="listitem"
              className="week-day"
              data-over={over === d.day || undefined}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(d.day);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const id = e.dataTransfer.getData("text/plain");
                const item = optimistic.find((i) => i.postId === id);
                if (item && item.day !== d.day && !item.published) drop(id, d.day);
              }}
            >
              <p className="week-head">
                <span className="font-medium">Day {d.day}</span>
                <span>{d.label}</span>
              </p>
              <div className="week-cards">
                {dayItems.map((i) => (
                  <button
                    key={i.postId}
                    type="button"
                    className="cal-card"
                    draggable={!i.published}
                    aria-label={`${i.channelLabel} for ${i.audience}, ${i.whenIst}${i.published ? ", simulated: published" : ""}`}
                    aria-pressed={selected === i.postId}
                    data-published={i.published || undefined}
                    data-trio={i.coreTrio || undefined}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", i.postId)}
                    onClick={() => {
                      setSelected(i.postId);
                      requestAnimationFrame(() => {
                        if (window.matchMedia("(max-width: 1100px)").matches) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      });
                    }}
                  >
                    <span className="cal-time num">
                      {i.timeIst}
                      {i.nextDay ? <span className="cal-plus" title="Next calendar day in IST"> +1</span> : null}
                      <span className="cal-tz"> IST</span>
                    </span>
                    <span className="font-medium cal-channel">{i.channelLabel}</span>
                    <span className="sub-line">{i.audience}</span>
                    {i.audienceTime ? <span className="sub-line num">{i.audienceTime}</span> : null}
                    {i.published ? <span className="pill">Simulated: published</span> : i.moved ? <span className="pill">Moved</span> : null}
                  </button>
                ))}
                {d.day === 7 && !dayItems.length ? (
                  <p className="week-note">
                    Next-move review from tracked data, on <Link href="/results" className="underline">Results</Link>.
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <p className="sub-line" style={{ margin: "10px 0 var(--gap)" }}>
        <span className="trio-key" aria-hidden /> Core trio. Drag a post to another day to move it, or select it to change the time. Day 8 onward is the evergreen round, proposed from tracked results.
      </p>
      <div ref={detailRef}>{current ? <Detail key={`${current.postId}-${current.day}-${current.timeIst}-${current.published}`} item={current} days={days} /> : null}</div>
    </>
  );
}
