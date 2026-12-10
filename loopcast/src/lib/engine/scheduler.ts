/**
 * Mock scheduler (engine-prompt.md step 5 SCHEDULE).
 * Days follow the icp.md §6a pilot-week sequencing (or the core-trio-first order for other briefs).
 * Times come from each platform's behaviour in icp.md §3 and are shown in IST plus the audience's
 * zone. They are starting points to test, not measured best times.
 */
import { CHANNELS, ICPS, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import type { Lane, UseCase } from "@/lib/db/schema";

export const IST = "Asia/Kolkata";

/** Where each ICP mostly is (icp.md §2 demographics). Where it is split, the reason says so. */
export const AUDIENCE_TZ: Record<IcpId, { tz: string; why: string }> = {
  "ICP-A": { tz: IST, why: "founders in metro India" },
  "ICP-B": { tz: "America/New_York", why: "content leads across the US, EU and India, timed for the US East Coast" },
  "ICP-C": { tz: IST, why: "agencies in Mumbai, Bengaluru and Delhi" },
  "ICP-D": { tz: IST, why: "services firms in Indian metros" },
  "ICP-E": { tz: IST, why: "creators in India and global English-speaking audiences" },
  "ICP-F": { tz: "Europe/London", why: "GTM engineers clustered in India, Europe and the US; a UK morning is an Indian afternoon" },
};

/** Local time in the audience's zone, and why (icp.md §3 platform behaviour). */
const WINDOW: Record<ChannelKey, { hh: number; mm: number; why: string }> = {
  "linkedin-post": { hh: 8, mm: 30, why: "Readers decide in the first two lines, mostly on mobile between meetings (icp.md P1). A start-of-day post has the working day to collect the early comments the feed rewards." },
  "linkedin-carousel": { hh: 9, mm: 0, why: "Documents get saved and shared internally (icp.md P1), so it goes out at the start of the working day, when “sending this to my team” happens." },
  "linkedin-video": { hh: 12, mm: 30, why: "A 30–60 second captioned clip fits a lunch-break scroll (icp.md P3c)." },
  newsletter: { hh: 7, mm: 30, why: "Newsletters are read in morning triage and the subject decides in about a second (icp.md P2). Landing before the workday puts it near the top." },
  "instagram-reel": { hh: 19, mm: 30, why: "Reels are a thumb-scroll, sound-off format (icp.md P3); the evening is when people scroll to be entertained or taught fast." },
  "youtube-short": { hh: 18, mm: 30, why: "Shorts are a swipe feed like Reels (icp.md P3b); an early-evening slot catches the commute and after-work scroll." },
  "youtube-long": { hh: 18, mm: 0, why: "Long-form is searched and chosen (icp.md P3b); an evening slot leaves time for a full 6–8 minute watch." },
  community: { hh: 10, mm: 0, why: "Value-first posts need a mid-morning slot when members are active to answer questions (icp.md P4)." },
  "x-thread": { hh: 9, mm: 0, why: "A morning slot for a fast, opinionated feed (icp.md P5)." },
};

export interface ScheduleItem {
  postId: string;
  lane: Lane;
  icpId: IcpId;
  channel: ChannelKey;
  coreTrio: boolean;
}

export interface CalendarSlot {
  post_id: string;
  day: number;
  at: string;
  audience_tz: string;
  time_ist: string;
  audience_time: string;
  reason: string;
}

/* ---------- time-zone helpers (Intl only, DST-safe) ---------- */

function offsetMinutes(date: Date, tz: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** Wall-clock time in a zone → the real instant. */
export function zonedTime(ymd: string, hh: number, mm: number, tz: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let t = guess - offsetMinutes(new Date(guess), tz) * 60000;
  const second = guess - offsetMinutes(new Date(t), tz) * 60000;
  if (second !== t) t = second;
  return new Date(t);
}

export function ymdIn(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function clock(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

export function tzAbbr(date: Date, tz: string): string {
  if (tz === IST) return "IST";
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(date).find((p) => p.type === "timeZoneName")?.value ?? tz;
}

/** Day 1 is the day after the brief was read, as a date in IST. */
export function weekAnchor(createdAt: Date): string {
  return addDays(ymdIn(createdAt, IST), 1);
}

/* ---------- sequencing ---------- */

function dayFor(item: ScheduleItem, useCase: UseCase, index: number): { day: number; why: string } {
  if (useCase === "use-case-1-self-promotion") {
    const key = `${item.lane}:${item.channel}`;
    const map: Record<string, { day: number; why: string }> = {
      "gtm-engineers:linkedin-carousel": { day: 1, why: "Day 1: the GTM-engineer teardown goes first to seed credibility (icp.md §6a)." },
      "gtm-engineers:linkedin-video": { day: 2, why: "Day 2: the screen demo follows the teardown while it is still being discussed (icp.md §6a)." },
      "creators:instagram-reel": { day: 2, why: "Day 2: creator Reels run on days 2–5 (icp.md §6a)." },
      "buyers:linkedin-post": { day: 3, why: "Day 3: the buyer post comes after the teardown so it can cite real engagement, real numbers only (icp.md §6a)." },
      "buyers:newsletter": { day: 4, why: "Day 4: the email lands the morning after the buyer post, so it can point readers to a conversation already under way." },
      "buyers:youtube-short": { day: 4, why: "Day 4: the buyer Short rounds out the core trio in the middle of the week." },
      "buyers:linkedin-carousel": { day: 5, why: "Day 5: the agency carousel goes out once the buyer post has set the frame." },
      "creators:youtube-short": { day: 3, why: "Day 3: creator Shorts run on days 2–5 (icp.md §6a)." },
      "creators:youtube-long": { day: 6, why: "Day 6: the long-form walkthrough comes after the Reels have warmed up the audience (icp.md §6a)." },
    };
    if (map[key]) return map[key];
  }
  if (item.coreTrio) {
    const order: ChannelKey[] = ["linkedin-post", "newsletter", "youtube-short", "instagram-reel"];
    const i = Math.max(0, order.indexOf(item.channel));
    return { day: i + 1, why: `Day ${i + 1}: the core trio goes out first, one per day, so each one's clicks can be read on their own.` };
  }
  const day = Math.min(6, 4 + (index % 3));
  return { day, why: `Day ${day}: extra lanes follow the core trio.` };
}

export function schedule(
  items: ScheduleItem[],
  useCase: UseCase,
  anchor: string,
  taken: { day: number; channel: string; at: Date }[] = [],
): CalendarSlot[] {
  const used = [...taken];
  return items.map((item, index) => {
    const { day, why: dayWhy } = dayFor(item, useCase, index);
    const aud = AUDIENCE_TZ[item.icpId];
    const win = WINDOW[item.channel];
    let at = zonedTime(addDays(anchor, day - 1), win.hh, win.mm, aud.tz);
    // two posts on one platform at the same minute compete with each other; push the second an hour
    const platform = CHANNELS[item.channel].platform;
    while (used.some((u) => CHANNELS[u.channel as ChannelKey]?.platform === platform && Math.abs(u.at.getTime() - at.getTime()) < 3600000))
      at = new Date(at.getTime() + 3600000);
    used.push({ day, channel: item.channel, at });
    const local = `${clock(at, aud.tz)} ${tzAbbr(at, aud.tz)}`;
    const audienceLine =
      aud.tz === IST
        ? `${clock(at, IST)} IST suits ${ICPS[item.icpId].short.toLowerCase()} (${aud.why}).`
        : `${local} is ${clock(at, IST)} IST, for ${aud.why}.`;
    return {
      post_id: item.postId,
      day,
      at: at.toISOString(),
      audience_tz: aud.tz,
      time_ist: clock(at, IST),
      audience_time: local,
      reason: `${dayWhy} ${win.why} ${audienceLine}`,
    };
  });
}
