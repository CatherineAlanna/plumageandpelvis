"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cast, bill } from "@/mocks/cast";
import { useDanceParty, youTubePoster } from "@/mocks/useDanceParty";
import { Well, ArrowOut, fmtClock } from "@/mocks/Well";
import type { Exhibit } from "@/data/types";
import { EvidenceSheet } from "./EvidenceSheet";
import s from "./lek.module.css";

/** The word painted on the dome. "30 Second Dance Party" is a trademarked
 *  product name, so the button says something of our own. */
const PAINTED = "Strut";

/** Hidden for now; flip to true to bring the archive link back. */
const SHOW_ARCHIVE_LINK = false;

function Floor({ exhibit, children }: { exhibit: Exhibit; children: React.ReactNode }) {
  const b = bill(exhibit);
  const { birdHost, humanHost, phase, remaining, canParty, toggle } = useDanceParty(exhibit);
  const live = phase === "party";

  return (
    <div className={s.floor} data-phase={phase}>
      <div className={s.lights} aria-hidden="true" />

      <h1 className={s.word}>
        <span className={s.top}>Plumage</span>
        <span className={s.amp}>&amp;</span>
        <span className={s.bottom}>Pelvis</span>
      </h1>

      <div className={s.pair}>
        <Well hostRef={birdHost} live={live} poster={youTubePoster(exhibit.bird.video)} className={`${s.panel} ${s.bird}`}>
          <span className={s.tape}>{b.bird}</span>
        </Well>
        <span className={s.ampPhone} aria-hidden="true">&amp;</span>
        <Well
          hostRef={humanHost}
          live={live}
          poster={youTubePoster(exhibit.human.video)}
          className={`${s.panel} ${s.human}`}
        >
          {!exhibit.human.video.videoId && (
            <a className={s.offsite} href={exhibit.human.video.sourceUrl} target="_blank" rel="noopener noreferrer">
              Watch at source <ArrowOut />
            </a>
          )}
          <span className={s.tape}>{b.human}</span>
        </Well>
      </div>

      <div className={s.dock}>
      <div className={s.console}>
        <button
          type="button"
          className={s.panic}
          onClick={toggle}
          disabled={!canParty}
          aria-pressed={phase !== "idle"}
          aria-label={phase === "idle" ? `${PAINTED}: play both dances together for 30 seconds` : "Stop"}
          title={phase === "idle" ? "Both dances, his music, 30 seconds" : "Stop"}
        >
          <span className={s.housing} aria-hidden="true">
            <span className={s.dome}>
              <span className={s.domeText}>{live ? fmtClock(remaining) : phase === "cueing" ? "…" : PAINTED}</span>
            </span>
          </span>
        </button>
        {!canParty && <p className={s.pending}>Music clip not cleared yet</p>}
      </div>

      {children}
      </div>
    </div>
  );
}

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

function NextIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5l10 7-10 7z" fill="currentColor" />
      <rect x="16" y="5" width="3.5" height="14" fill="currentColor" />
    </svg>
  );
}

/** Where the deal is kept, so leaving for the archive and coming back (or
 *  reloading) never reshuffles the pairing on the floor. Per tab. */
const DEAL_KEY = "pp-lek-deal";
/** History-state flag marking the entry pushed when the evidence opens. */
const EVIDENCE_STATE = "ppEvidence";

function readDeal(): { deck: number[]; pos: number } | null {
  try {
    const raw = sessionStorage.getItem(DEAL_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as { deck?: unknown; pos?: unknown };
    const deck = d.deck;
    const pos = d.pos;
    if (
      !Array.isArray(deck) ||
      deck.length !== cast.length ||
      typeof pos !== "number" ||
      pos < 0 ||
      pos >= deck.length ||
      [...deck].sort((a, b) => a - b).some((v, k) => v !== k)
    ) {
      return null;
    }
    return { deck: deck as number[], pos };
  } catch {
    return null;
  }
}

function evidenceInHistory(): string | null {
  const st = window.history.state as Record<string, unknown> | null;
  const v = st?.[EVIDENCE_STATE];
  return typeof v === "string" ? v : null;
}

/** The homepage: one random pairing per visit, then Next deals the rest
 *  in a shuffled order before any pairing repeats. Only Next changes the
 *  pairing; the evidence opens over the floor and leaves it untouched. */
export function Lek() {
  const [deck, setDeck] = useState<number[]>(() => cast.map((_, k) => k));
  const [pos, setPos] = useState(0);
  const [dealt, setDealt] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const exhibit = cast[deck[pos]];
  const currentId = useRef(exhibit.id);
  currentId.current = exhibit.id;

  useEffect(() => {
    const saved = readDeal();
    const d = saved ?? { deck: shuffled(cast.length), pos: 0 };
    setDeck(d.deck);
    setPos(d.pos);
    setDealt(true);
    // Reloaded with the evidence open: open it again for the same pairing.
    if (evidenceInHistory() === cast[d.deck[d.pos]].id) setEvidenceOpen(true);
  }, []);

  useEffect(() => {
    if (!dealt) return;
    try {
      sessionStorage.setItem(DEAL_KEY, JSON.stringify({ deck, pos }));
    } catch {
      /* private mode etc.: the pairing just won't survive a reload */
    }
  }, [dealt, deck, pos]);

  // Browser back closes the evidence; forward reopens it, but only for the
  // pairing it was opened on. Neither ever touches the deal.
  useEffect(() => {
    const onPop = () => setEvidenceOpen(evidenceInHistory() === currentId.current);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openEvidence = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Modified clicks still open the full archive page in a new tab.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (evidenceInHistory() !== exhibit.id) {
      window.history.pushState({ [EVIDENCE_STATE]: exhibit.id }, "");
    }
    setEvidenceOpen(true);
  };

  const returnToSpecimens = useCallback(() => {
    // Step back off the entry we pushed, so Back afterwards leaves the page
    // as usual. popstate then closes the sheet.
    if (evidenceInHistory()) window.history.back();
    else setEvidenceOpen(false);
  }, []);

  const next = () => {
    if (pos + 1 < deck.length) {
      setPos(pos + 1);
    } else {
      // New shuffle, never opening on the pairing just shown.
      let d = shuffled(cast.length);
      if (d.length > 1 && d[0] === deck[pos]) d = [...d.slice(1), d[0]];
      setDeck(d);
      setPos(0);
    }
  };

  return (
    <div className={s.root}>
      <Floor key={exhibit.id} exhibit={exhibit}>
        {cast.length > 1 && (
          <button type="button" className={s.next} onClick={next} aria-label="Next pairing">
            Next <NextIcon />
          </button>
        )}
        <p className="mock-sr" aria-live="polite">
          Now showing {exhibit.bird.species} and {exhibit.human.performer}
        </p>
        <nav className={s.exits} aria-label="Site">
          <Link
            className={s.evidence}
            href={`/archive/${exhibit.slug}`}
            onClick={openEvidence}
            aria-haspopup="dialog"
          >
            <span className={s.caseLine}>Case file · {exhibit.movementType}</span>
            <span className={s.evidenceWord}>
              The evidence <ArrowOut size={22} />
            </span>
          </Link>
          {SHOW_ARCHIVE_LINK && (
            <Link className={s.dossier} href="/archive">
              The archive <ArrowOut />
            </Link>
          )}
        </nav>
      </Floor>
      <EvidenceSheet exhibit={exhibit} open={evidenceOpen} onReturn={returnToSpecimens} />
    </div>
  );
}
