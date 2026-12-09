// STAGE
// Turns a Lichess round name into the short stage label shown on a result row. Parts of a name are split by `|`,
// such as "Semifinals | Game 2", and a part may hold stage words and a number, such as "Semifinale Round 1" or
// "Quarti Spareggi".
// A game number after a stage becomes "G2", so "Semifinals | Game 2" reads "Semifinal, G2". A name with any part
// that is not recognised is shown as it is.

// Stage words in lower case, as Lichess broadcasts write them, with their label. Italian names appear in the
// Italian Championship.
const STAGE_WORDS: Record<string, string> = {
  final: "Final",
  finals: "Final",
  finale: "Final",
  semifinal: "Semifinal",
  semifinals: "Semifinal",
  "semi-final": "Semifinal",
  "semi-finals": "Semifinal",
  semifinale: "Semifinal",
  quarterfinal: "Quarterfinal",
  quarterfinals: "Quarterfinal",
  "quarter-final": "Quarterfinal",
  "quarter-finals": "Quarterfinal",
  quarti: "Quarterfinal",
  "round of 16": "Round of 16",
  ottavi: "Round of 16",
  "round of 32": "Round of 32",
  tiebreak: "Tiebreaks",
  tiebreaks: "Tiebreaks",
  "tie-break": "Tiebreaks",
  "tie-breaks": "Tiebreaks",
  spareggi: "Tiebreaks",
  playoff: "Playoff",
  playoffs: "Playoff",
  "play-off": "Playoff",
  armageddon: "Armageddon",
  rapid: "Rapid",
  blitz: "Blitz",
};

const STAGE_KEYS = Object.keys(STAGE_WORDS).sort((a, b) => b.length - a.length);

// A part is any stage words, then an optional number such as "3" or "3.1", which may follow "Round" or "Game".
const PART_PATTERN = /^(.*?)\s*(?:(?:\b(round|game)\s+)?(\d+(?:\.\d+)?))?$/i;

// One part of a round name. `numberWord` is the word in front of the number, such as "game", or empty for a bare
// number.
interface Part {
  stages: string[];
  numberWord: string;
  number: string | null;
}

export function toStage(roundName: string): string {
  const parts = splitParts(roundName).map(readPart);
  if (parts.some((part) => part === null)) return roundName.trim();
  return formatParts(parts as Part[]);
}

function splitParts(roundName: string): string[] {
  return roundName.split("|").map((part) => part.trim());
}

// Null when the part holds anything other than known stage words and a number. The whole part is read as stage
// words first, because a stage such as "Round of 16" ends in a number of its own.
function readPart(text: string): Part | null {
  return readStagesOnly(text) ?? readNumberedPart(text);
}

function readStagesOnly(text: string): Part | null {
  const stages = readStages(text);
  return stages && stages.length > 0 ? { stages, numberWord: "", number: null } : null;
}

// A bare number with no stage in front of it says nothing, so it is not recognised.
function readNumberedPart(text: string): Part | null {
  const match = text.match(PART_PATTERN);
  const stages = match ? readStages(match[1]!) : null;
  if (!match || stages === null) return null;
  const numberWord = (match[2] ?? "").toLowerCase();
  const number = match[3] ?? null;
  const saysSomething = stages.length > 0 || (number !== null && numberWord !== "");
  return saysSomething ? { stages, numberWord, number } : null;
}

// Reads stage words from the start of the text, the longest match first, so "round of 16" wins over a shorter
// word. Null when some of the text is not a stage word.
function readStages(text: string): string[] | null {
  const stages: string[] = [];
  let rest = text.trim().toLowerCase();
  while (rest !== "") {
    const word = STAGE_KEYS.find((key) => rest === key || rest.startsWith(`${key} `));
    if (word === undefined) return null;
    stages.push(STAGE_WORDS[word]!);
    rest = rest.slice(word.length).trim();
  }
  return stages;
}

// Labels are joined with commas. The first number of a name with no stage before it keeps its word, such as
// "Round 5" or "Game 12". A bare number stays next to its stage, such as "Semifinal 2".
function formatParts(parts: Part[]): string {
  const labels: string[] = [];
  for (const part of parts) {
    const afterStage = labels.length > 0 || part.stages.length > 0;
    labels.push(...formatStages(part));
    if (part.number && part.numberWord !== "") labels.push(formatNumber(part, afterStage));
  }
  return labels.join(", ");
}

// A bare number joins the last stage word of its part, such as "Semifinal 2".
function formatStages(part: Part): string[] {
  if (part.number === null || part.numberWord !== "") return part.stages;
  return part.stages.map((stage, index) => (index === part.stages.length - 1 ? `${stage} ${part.number}` : stage));
}

function formatNumber(part: Part, afterStage: boolean): string {
  if (afterStage) return `G${part.number}`;
  return `${part.numberWord === "game" ? "Game" : "Round"} ${part.number}`;
}
