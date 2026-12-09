// MUST-READ METER
// Four bars and a word that say how worth reading a game is. The bars are coloured by tier, and the word carries
// the same meaning for readers who cannot tell the colours apart.

import type { Tier } from "../../shared/types.ts";
import { TIER_BARS, TIER_WORDS } from "../lib/labels.ts";

const BAR_COUNT = 4;

export function MustReadMeter({ tier }: { tier: Tier }) {
  return (
    <span className={`meter tier-${tier}`}>
      <span className="meter-bars" aria-hidden="true">
        {renderBars(TIER_BARS[tier])}
      </span>
      <span className="meter-word">{TIER_WORDS[tier]}</span>
    </span>
  );
}

function renderBars(lit: number) {
  return Array.from({ length: BAR_COUNT }, (_, index) => (
    <span key={index} className={index < lit ? "meter-bar lit" : "meter-bar"} />
  ));
}
