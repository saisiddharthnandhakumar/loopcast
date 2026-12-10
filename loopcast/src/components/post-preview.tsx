"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { ChannelKey } from "@/lib/brand/knowledge";

export interface PreviewPost {
  channel: ChannelKey;
  hook: string;
  body: string;
  scriptOrSlides: string[];
  cta: string;
  hashtags: string[];
  linkPlacement: string;
  link: string | null;
}

/** Bold (**x**) and button ([x]) markup used by the newsletter draft. */
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

function LinkNote({ link, where }: { link: string | null; where: string }) {
  return (
    <div className="pv-link">
      <span className="pv-link-label">{where}</span>
      {link ? <span className="mono pv-url">{link}</span> : <span>Tracked link is created when you approve</span>}
    </div>
  );
}

function Author({ meta }: { meta: string }) {
  return (
    <div className="pv-author">
      <span className="pv-avatar" aria-hidden>
        L
      </span>
      <div>
        <p className="font-medium">Loopcast</p>
        <p className="pv-meta">{meta}</p>
      </div>
    </div>
  );
}

const FOLD = 210;

function LinkedInText({ body, hashtags }: { body: string; hashtags: string[] }) {
  const [open, setOpen] = useState(false);
  const cut = body.length > FOLD && !open;
  const shown = cut ? body.slice(0, body.lastIndexOf(" ", FOLD)) : body;
  return (
    <div className="pv-text">
      {shown}
      {cut ? (
        <>
          …{" "}
          <button type="button" className="pv-more" onClick={() => setOpen(true)}>
            see more
          </button>
        </>
      ) : null}
      {!cut && hashtags.length ? <p className="pv-tags">{hashtags.map((h) => `#${h}`).join(" ")}</p> : null}
    </div>
  );
}

function LinkedIn({ p }: { p: PreviewPost }) {
  return (
    <>
      <Author meta="Content distribution · now" />
      <LinkedInText body={p.body} hashtags={p.hashtags} />
      <div className="pv-actions" aria-hidden>
        <span>Like</span>
        <span>Comment</span>
        <span>Repost</span>
        <span>Send</span>
      </div>
      <LinkNote link={p.link} where="First comment" />
    </>
  );
}

function Carousel({ p }: { p: PreviewPost }) {
  return (
    <>
      <Author meta="Content distribution · now" />
      <LinkedInText body={p.body} hashtags={p.hashtags} />
      <ol className="pv-slides" aria-label="Carousel slides">
        {p.scriptOrSlides.map((s, i) => (
          <li key={i} className="pv-slide" data-first={i === 0 || undefined}>
            <span className="pv-slide-n num">
              {i + 1}/{p.scriptOrSlides.length}
            </span>
            <p>{s}</p>
          </li>
        ))}
      </ol>
      <LinkNote link={p.link} where="First comment" />
    </>
  );
}

function Newsletter({ p }: { p: PreviewPost }) {
  const preview = p.scriptOrSlides[0] ?? "";
  const lines = p.body.split("\n");
  return (
    <>
      <dl className="pv-mailhead">
        <dt>From</dt>
        <dd>Loopcast</dd>
        <dt>Subject</dt>
        <dd className="font-medium">
          {p.hook} <span className="pv-meta num">· {p.hook.length}/45</span>
        </dd>
        <dt>Preview</dt>
        <dd className="pv-meta">{preview}</dd>
      </dl>
      <div className="pv-mail">
        {lines.map((l, i) => {
          const btn = l.match(/^\[(.+)\]$/);
          if (btn)
            return (
              <p key={i}>
                <span className="pv-button">{btn[1]}</span>
              </p>
            );
          return l.trim() ? <p key={i}>{inline(l)}</p> : null;
        })}
      </div>
      <LinkNote link={p.link} where="CTA button" />
    </>
  );
}

function Video({ p }: { p: PreviewPost }) {
  const beats = p.scriptOrSlides.map((b) => b.split("|").map((x) => x.trim()));
  const first = beats[0];
  const where = p.channel === "instagram-reel" ? "Link in bio" : p.channel === "linkedin-video" ? "First comment" : "Description, first line";
  return (
    <>
      <div className="pv-video">
        <div className="pv-phone" aria-label="First frame">
          <span className="pv-onscreen">{first?.[2] ?? p.hook}</span>
          <span className="pv-caption">{p.hook}</span>
        </div>
        <div className="pv-text pv-video-caption">
          <p className="pv-meta">Caption</p>
          {p.body}
          {p.hashtags.length ? <p className="pv-tags">{p.hashtags.map((h) => `#${h}`).join(" ")}</p> : null}
        </div>
      </div>
      <div className="table-wrap pv-beats">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Say</th>
              <th>On screen</th>
              <th>B-roll</th>
            </tr>
          </thead>
          <tbody>
            {beats.map((b, i) => (
              <tr key={i}>
                <td className="num" style={{ whiteSpace: "nowrap" }}>
                  {b[0]}
                </td>
                <td>{b[1]}</td>
                <td>{b[2]}</td>
                <td className="pv-meta">{b[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LinkNote link={p.link} where={where} />
    </>
  );
}

function YouTubeLong({ p }: { p: PreviewPost }) {
  const thumb = p.scriptOrSlides.find((s) => s.startsWith("Thumbnail:"))?.slice(10).trim() ?? "";
  return (
    <>
      <div className="pv-thumb" aria-label="Thumbnail">
        <span>{thumb}</span>
      </div>
      <p className="font-medium" style={{ marginTop: 10, fontSize: 15 }}>
        {p.hook}
      </p>
      <p className="pv-meta">Loopcast · {p.hook.length}/70 characters</p>
      <div className="pv-text pv-desc">{p.body}</div>
      <LinkNote link={p.link} where="Description, first line" />
    </>
  );
}

function Plain({ p }: { p: PreviewPost }) {
  return (
    <>
      <Author meta="now" />
      <div className="pv-text">{p.body}</div>
      <LinkNote link={p.link} where={p.linkPlacement} />
    </>
  );
}

const LABEL: Partial<Record<ChannelKey, string>> = {
  "linkedin-post": "LinkedIn feed",
  "linkedin-carousel": "LinkedIn document post",
  "linkedin-video": "LinkedIn video",
  newsletter: "Inbox",
  "youtube-short": "YouTube Shorts",
  "instagram-reel": "Instagram Reels",
  "youtube-long": "YouTube watch page",
};

export function PostPreview({ p: raw }: { p: PreviewPost }) {
  // the writer leaves {{link}} where the tracked URL goes; it only exists after approval
  const p = { ...raw, body: raw.body.replaceAll("{{link}}", raw.link ?? "[tracked link, made on approval]") };
  const body = (() => {
    switch (p.channel) {
      case "linkedin-post":
        return <LinkedIn p={p} />;
      case "linkedin-carousel":
        return <Carousel p={p} />;
      case "newsletter":
        return <Newsletter p={p} />;
      case "youtube-short":
      case "instagram-reel":
      case "linkedin-video":
        return <Video p={p} />;
      case "youtube-long":
        return <YouTubeLong p={p} />;
      default:
        return <Plain p={p} />;
    }
  })();
  return (
    <figure className="pv" data-ui aria-label={`${LABEL[p.channel] ?? "Platform"} preview`}>
      <figcaption className="pv-head">
        <span>{LABEL[p.channel] ?? "Preview"}</span>
        <span>Preview · not published</span>
      </figcaption>
      <div className="pv-body">{body}</div>
    </figure>
  );
}
