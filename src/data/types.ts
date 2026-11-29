// Content model for the archive. Follows the schema in the "First Three
// Exhibits" brief, keeping unverified material explicitly labelled.

export type Citation = {
  label: string;
  url: string;
  /** Few-word name for discreet source links on the evidence sheet. */
  short?: string;
};

export type VideoSource = {
  /** youtube/vimeo embed the publisher's own player; external links out only. */
  provider: "youtube" | "vimeo" | "external";
  videoId?: string;
  /** Page for "Watch original". Always required. */
  sourceUrl: string;
  sourceTitle: string;
  creator: string;
  /** Null until the clip has been watched and a segment confirmed. */
  startSeconds: number | null;
  endSeconds: number | null;
  rightsNote?: string;
};

export type LedgerRow = {
  dimension: string;
  avian: string;
  human: string;
};

export type ExhibitStatus = "candidate" | "verified" | "published";

/** Curator's ranking, a satirical editorial judgment rather than a measurement. */
export type MatchStrength = "unassessed" | "conceptual" | "moderate" | "uncanny";

export type Exhibit = {
  id: string;
  slug: string;
  number: number;
  title: string;
  movementType: string;
  status: ExhibitStatus;
  matchStrength: MatchStrength;
  /** Deadpan editorial line. Comedy, not science. */
  description: string;
  scientificClaimDisclaimer: string;
  bird: {
    species: string;
    scientificName: string;
    video: VideoSource;
    /** 100–160 words of sourced, verified natural history. */
    naturalHistory: string;
    facts: string[];
    citations: Citation[];
  };
  human: {
    performer: string;
    work: string;
    video: VideoSource;
    alternatives?: Citation[];
  };
  /** The homepage evidence sheet: about 30–60 words (two or three sentences)
   *  per subject. */
  evidence: {
    /** Documented behaviour only, restated from the sourced `bird` material. */
    avian: string;
    /** Affectionate, deadpan field observation. Celebrates the performer,
     *  uses no gendered language, and never ridicules. The sheet appends the
     *  signature "It's science." itself, so leave it out here. */
    human: {
      /** Short heading, e.g. "Hip articulation". */
      observation: string;
      text: string;
    };
  };
  /** What the viewer should notice. Editorial; asserts no synchronization. */
  observation: string[];
  ledger: LedgerRow[];
  reviewNotes: string;
};
