"use client";

import { useEffect, useRef } from "react";
import { catalogNumber, exhibitNumber, matchLabel } from "@/data/exhibits";
import type { Exhibit } from "@/data/types";
import { bill } from "@/mocks/cast";
import s from "./evidence.module.css";

const sourceName = (c: { short?: string; url: string }) =>
  c.short ?? new URL(c.url).hostname.replace(/^www\./, "");

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 5 10 12l10 7z" fill="currentColor" />
      <rect x="4.5" y="5" width="3.5" height="14" fill="currentColor" />
    </svg>
  );
}

/**
 * The evidence for the pairing on the floor, shown over it rather than
 * instead of it. The lek stays mounted underneath, so returning puts the
 * visitor back exactly where they were. Uses a native modal <dialog>, which
 * traps focus, makes the floor inert, and hands focus back to the evidence
 * tag on close.
 */
export function EvidenceSheet({
  exhibit,
  open,
  onReturn,
}: {
  exhibit: Exhibit;
  open: boolean;
  onReturn: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const b = bill(exhibit);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.scrollTop = 0;
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={s.sheet}
      aria-labelledby="evidence-title"
      onCancel={(e) => {
        // Escape: return the same way the button does, so history stays in step.
        e.preventDefault();
        onReturn();
      }}
      onClick={(e) => {
        // A click on the backdrop dismisses too.
        if (e.target === e.currentTarget) onReturn();
      }}
    >
      <div className={s.inner}>
        <header className={s.head}>
          <p className={s.caseLine}>
            Case file {catalogNumber(exhibit.number)} · {exhibit.movementType}
          </p>
          <button type="button" className={s.close} onClick={onReturn} aria-label="Return to the Specimens">
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
            </svg>
          </button>
        </header>

        <h2 id="evidence-title" className={s.title}>
          The evidence
          <span className={s.titleSub}>{exhibit.title}</span>
        </h2>
        <p className={s.lede}>{exhibit.description}</p>

        <div className={s.specimens}>
          <section className={`${s.specimen} ${s.avian}`} aria-labelledby="evidence-avian">
            <span className={s.tape}>Specimen A · Avian</span>
            <h3 id="evidence-avian" className={s.name}>{exhibit.bird.species}</h3>
            <p className={s.sub}><i>{exhibit.bird.scientificName}</i></p>
            <p className={s.body}>{exhibit.evidence.avian}</p>
            <p className={s.sources}>
              <span className={s.sourcesLabel}>Sourced from</span>{" "}
              {exhibit.bird.citations.map((c, k) => (
                <span key={c.url}>
                  {k > 0 && ", "}
                  <a href={c.url} target="_blank" rel="noopener noreferrer" title={c.label}>
                    {sourceName(c)}
                    <span className="mock-sr"> (opens in a new tab)</span>
                  </a>
                </span>
              ))}
            </p>
          </section>

          <section className={`${s.specimen} ${s.human}`} aria-labelledby="evidence-human">
            <span className={s.tape}>Specimen B · Human</span>
            <h3 id="evidence-human" className={s.name}>{exhibit.human.performer}</h3>
            <p className={s.sub}>{exhibit.human.work}</p>
            <p className={s.observation}>
              Observation {exhibitNumber(exhibit.number)} · {exhibit.evidence.human.observation}
            </p>
            <p className={s.body}>{exhibit.evidence.human.text}</p>
            <p className={s.signature}>It’s science.</p>
          </section>
        </div>

        <div className={s.verdictRow}>
          <p className={s.verdict}>
            <span className={s.verdictLabel}>Resemblance</span>
            <span className={s.stamp}>{matchLabel[exhibit.matchStrength]}</span>
          </p>
          <p className={s.fine}>
            Bird facts are sourced. Everything else is the Institute’s own editorial judgment.
          </p>
        </div>

        <footer className={s.foot}>
          <p className={s.waiting}>
            {b.bird} &amp; {b.human} are waiting exactly where you left them.
          </p>
          <button type="button" className={s.return} onClick={onReturn}>
            <BackIcon />
            Return to the Specimens
          </button>
        </footer>
      </div>
    </dialog>
  );
}
