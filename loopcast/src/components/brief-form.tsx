"use client";

import { useActionState, useMemo, useState, type ChangeEvent } from "react";
import { createCampaign, type BriefState } from "@/app/actions";
import { BRAND, ICPS, LANES, OBJECTIVES, type IcpId } from "@/lib/brand/knowledge";
import { SAMPLE_ARTICLE } from "@/lib/engine/sample";

const MIN_WORDS = 150;
const KINDS = [
  { id: "article", label: "Article" },
  { id: "transcript", label: "Transcript" },
  { id: "report", label: "Report" },
  { id: "post", label: "Post" },
] as const;

export interface BriefDefaults {
  title: string;
  body: string;
  kind: string;
  objective: string;
  icp: string;
  useCase: string;
  lanes: string[];
  isSample: boolean;
}

export function BriefForm({ defaults, hasCampaign }: { defaults: BriefDefaults; hasCampaign: boolean }) {
  const [state, action, pending] = useActionState<BriefState, FormData>(createCampaign, {});
  const v = state.values;
  const [title, setTitle] = useState(v?.title ?? defaults.title);
  const [body, setBody] = useState(v?.body ?? defaults.body);
  const [kind, setKind] = useState(v?.kind ?? defaults.kind);
  const [useCase, setUseCase] = useState(v?.useCase ?? defaults.useCase);
  const [isSample, setIsSample] = useState(v ? v.isSample === "true" : defaults.isSample);
  const [fileError, setFileError] = useState<string | null>(null);

  const words = useMemo(() => body.trim().split(/\s+/).filter(Boolean).length, [body]);
  const tooShort = words < MIN_WORDS;

  function useSample() {
    setTitle(SAMPLE_ARTICLE.title);
    setBody(SAMPLE_ARTICLE.body);
    setKind(SAMPLE_ARTICLE.kind);
    setUseCase("use-case-1-self-promotion");
    setIsSample(true);
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(txt|md|markdown)$/i.test(file.name) && !file.type.startsWith("text/")) {
      setFileError(`${file.name} isn't a text file. Upload .txt or .md, or paste the text.`);
      return;
    }
    setFileError(null);
    setBody(await file.text());
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    setIsSample(false);
  }

  return (
    <form action={action}>
      <input type="hidden" name="isSample" value={String(isSample)} />
      <div className="title-row">
        <div>
          <h1>Brief</h1>
          <p className="sub">
            {hasCampaign
              ? "Planning again replaces the current campaign and its channel plan."
              : "One source asset per campaign. Every proof point is quoted from it. To see a finished campaign first, use Load demo in the sidebar."}
          </p>
        </div>
        <button
          type="submit"
          className="btn primary"
          disabled={pending || tooShort || !title.trim()}
          title={tooShort ? `Needs at least ${MIN_WORDS} words of source text` : undefined}
        >
          {pending ? "Reading the source…" : "Read it and plan channels"}
        </button>
      </div>

      <div className="grid top">
        <section className="panel" style={{ gridColumn: "span 7" }} aria-labelledby="source-h">
          <header>
            <h2 id="source-h">Source asset</h2>
            <div className="flex items-center gap-2">
              {isSample ? <span className="pill sample">Sample</span> : null}
              <span className={`stamp num ${tooShort && words > 0 ? "text-[var(--warning)]" : ""}`}>
                {words.toLocaleString("en-IN")} words{tooShort ? ` · needs ${MIN_WORDS}+` : ""}
              </span>
            </div>
          </header>

          {state.error ? (
            <p className="error-box" role="alert" style={{ marginBottom: 16 }}>
              {state.error}
            </p>
          ) : null}

          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <fieldset className="field">
            <legend className="font-medium" style={{ marginBottom: 8 }}>
              Type
            </legend>
            <div className="segmented" role="radiogroup">
              {KINDS.map((k) => (
                <label key={k.id} className="seg-option">
                  <input
                    type="radio"
                    name="kind"
                    value={k.id}
                    checked={kind === k.id}
                    onChange={() => setKind(k.id)}
                    className="sr-only"
                  />
                  <span>{k.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <label htmlFor="body">Text</label>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <label className="card-link" style={{ cursor: "pointer" }}>
                  Upload a .txt or .md
                  <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="sr-only" onChange={onFile} />
                </label>
                <button type="button" className="card-link" onClick={useSample}>
                  Use the sample article
                </button>
              </div>
            </div>
            <textarea
              id="body"
              name="body"
              className="input"
              rows={18}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (isSample && e.target.value !== SAMPLE_ARTICLE.body) setIsSample(false);
              }}
              placeholder="Paste the article, transcript, report or post. Loopcast quotes its proof points from this text only."
            />
            {fileError ? <p className="hint" style={{ color: "var(--negative)" }}>{fileError}</p> : null}
            {isSample ? (
              <p className="hint">
                Sample written for the demo from the sourced figures in company.md §2. Replace it with the real
                “how it works” write-up before going live.
              </p>
            ) : null}
          </div>
        </section>

        <div style={{ gridColumn: "span 5", display: "grid", gap: "var(--gap)" }}>
          <section className="panel" aria-labelledby="campaign-h">
            <header>
              <h2 id="campaign-h">Campaign</h2>
            </header>

            <fieldset>
              <legend className="font-medium" style={{ marginBottom: 8 }}>
                Objective
              </legend>
              {OBJECTIVES.map((o) => (
                <label key={o.id} className="choice">
                  <input
                    type="radio"
                    name="objective"
                    value={o.id}
                    defaultChecked={(v?.objective ?? defaults.objective) === o.id}
                  />
                  <span>
                    <span className="block font-medium">{o.label}</span>
                    <span className="block" style={{ color: "var(--muted)" }}>{o.detail}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="icp">Primary audience</label>
              <select id="icp" name="icp" className="input" defaultValue={v?.icp ?? defaults.icp}>
                {(Object.keys(ICPS) as IcpId[]).map((id) => (
                  <option key={id} value={id}>
                    {id} · {ICPS[id].name}
                  </option>
                ))}
              </select>
              <p className="hint">Gets the core trio: a LinkedIn post, a newsletter and a short video script.</p>
            </div>

            <fieldset className="field" style={{ marginTop: 16 }}>
              <legend className="font-medium" style={{ marginBottom: 8 }}>
                What is this campaign for?
              </legend>
              <div className="segmented" role="radiogroup">
                <label className="seg-option">
                  <input
                    type="radio"
                    name="useCase"
                    value="use-case-1-self-promotion"
                    checked={useCase === "use-case-1-self-promotion"}
                    onChange={() => setUseCase("use-case-1-self-promotion")}
                    className="sr-only"
                  />
                  <span>Promote Loopcast</span>
                </label>
                <label className="seg-option">
                  <input
                    type="radio"
                    name="useCase"
                    value="custom"
                    checked={useCase === "custom"}
                    onChange={() => setUseCase("custom")}
                    className="sr-only"
                  />
                  <span>Another brief</span>
                </label>
              </div>
            </fieldset>

            {useCase === "use-case-1-self-promotion" ? (
              <div style={{ marginTop: 16 }}>
                <p className="font-medium" style={{ marginBottom: 4 }}>
                  Lanes
                </p>
                <div className="rows">
                  {LANES.map((lane) => (
                    <label key={lane.id} className="row" style={{ alignItems: "flex-start", cursor: lane.core ? "default" : "pointer" }}>
                      <span style={{ flex: 1 }}>
                        <span className="block font-medium">
                          {lane.label} <span style={{ color: "var(--muted)", fontWeight: 400 }}>· {lane.audience}</span>
                        </span>
                        <span className="block" style={{ color: "var(--muted)" }}>{lane.detail}</span>
                      </span>
                      <input
                        type="checkbox"
                        className="switch"
                        name="lanes"
                        value={lane.id}
                        defaultChecked={lane.core || defaults.lanes.includes(lane.id)}
                        disabled={lane.core}
                        aria-label={lane.core ? `${lane.label} lane is always on` : `Include the ${lane.label} lane`}
                        style={{ marginTop: 2 }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <p className="hint" style={{ marginTop: 16, color: "var(--muted)" }}>
                Channels come from the icp.md routing matrix for the primary audience, objective channels first.
              </p>
            )}
          </section>

          <section className="panel" aria-labelledby="brand-h">
            <header>
              <h2 id="brand-h">Brand</h2>
              <span className="meta">From company.md</span>
            </header>
            <dl className="kv">
              <dt>Name</dt>
              <dd>{BRAND.name}</dd>
              <dt>Promise</dt>
              <dd>{BRAND.oneLiner}</dd>
              <dt>Voice</dt>
              <dd>{BRAND.voice}</dd>
              <dt>Never say</dt>
              <dd>{BRAND.bannedPhrases.slice(0, 5).map((p) => `“${p}”`).join(", ")}</dd>
            </dl>
          </section>
        </div>
      </div>
    </form>
  );
}
