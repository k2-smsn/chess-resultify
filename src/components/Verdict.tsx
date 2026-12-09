// VERDICT
// The one-sentence verdict, with its keywords coloured by tier.

import type { Keyword } from "../../shared/types.ts";
import { splitVerdict } from "../lib/highlight.ts";

export function Verdict({ verdict, keywords }: { verdict: string; keywords: Keyword[] }) {
  return (
    <p className="verdict">
      {splitVerdict(verdict, keywords).map((piece, index) =>
        piece.tier === null ? piece.text : <mark key={index} className={`keyword tier-${piece.tier}`}>{piece.text}</mark>,
      )}
    </p>
  );
}
