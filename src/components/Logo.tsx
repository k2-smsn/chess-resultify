// LOGO
// Four rising bars in the four tier colours, the same bars as the must-read meter, so the mark says what the site
// does. `public/favicon.svg` draws the same mark for the browser tab.

const BARS = [
  { tier: "grey", height: 7 },
  { tier: "blue", height: 11 },
  { tier: "green", height: 15 },
  { tier: "gold", height: 19 },
];

export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      {BARS.map((bar, index) => (
        <rect
          key={bar.tier}
          x={1 + index * 6}
          y={21.5 - bar.height}
          width="4"
          height={bar.height}
          rx="1"
          fill={`var(--tier-${bar.tier})`}
        />
      ))}
    </svg>
  );
}
