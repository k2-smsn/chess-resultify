// NOTATION
// Writes a move the way chess readers expect it. The pipeline and the site share it, so a move reads the same in
// the writer's facts and on the game page.

// A move with its number, such as `32.Qg2` for White or `32...Bf4+` for Black. White plays the odd plies.
export function moveLabel(ply: number, san: string): string {
  return `${Math.ceil(ply / 2)}${ply % 2 === 1 ? "." : "..."}${san}`;
}
