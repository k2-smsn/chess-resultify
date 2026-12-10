# Resultify

Results of top chess events, each game with a one-line verdict, a must-read score and a short summary of the
moments that decided it.

A content pipeline finds finished rounds of official Lichess broadcasts, ranks their games, analyses the best ones
with Stockfish, finds the key moments in code and has Gemini write the text. It stores the results as JSON files.
A React and Vite site reads those files and is served as a static site.

## Local setup

1. Install Node 24.
2. Install a native Stockfish binary.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and fill it in:
   - `GEMINI_API_KEY`: a Gemini API key, from Google AI Studio. The free tier is enough for a daily run.
   - `STOCKFISH_PATH`: the full path of the Stockfish binary.
   - `LICHESS_TOKEN`: optional, raises the Lichess API rate limit.

The `.env` file is never committed.

## npm scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the site on the Vite dev server. |
| `npm run content` | Runs the content pipeline over the rounds that finished since the previous run. |
| `npm run build` | Builds the site into `dist`, then writes a page with its own title and description for each game and event. |
| `npm run preview` | Serves the built site from `dist`. |
| `npm test` | Runs the tests. |
| `npm run typecheck` | Checks the types. |

Flags for `npm run content` go after `--`, as in `npm run content -- --round <roundId>`:

- `--no-ai`: skips Gemini and writes facts-only game files, without changing the stored runs.
- `--manual`: marks the run as started by hand. Manual runs are kept apart from the daily ones.
- `--round <roundId>`: processes only that Lichess broadcast round. It implies `--manual`.

Each run summarises at most 10 games, and Stockfish takes a few minutes per game, so a full run can take about an
hour. Use `--round` for quick tests. Evaluations are cached in `data/evals`, so a second run over the same games is
fast.

## Where things live

- `scripts/`: the content pipeline. Its settings are in `scripts/config.ts`.
- `src/`: the site.
- `shared/`: types and helpers used by both.
- `data/`: the stored runs (`batches.json`) and the engine evaluation cache.
- `public/content/`: the game, event and index files the site reads.
- `.github/workflows/content.yml`: runs the pipeline every day at 06:00 UTC, and on demand, then commits the new
  content.

## Deploying

These steps are done by hand:

1. Create a GitHub repository and push this one to it.
2. In the repository, open Settings, Secrets and variables, Actions, and add the secret `GEMINI_API_KEY`, and
   optionally `LICHESS_TOKEN`.
3. In the Actions tab, enable workflows, then use "Run workflow" on the content workflow once to test it.
4. In Vercel, import the Git repository. It detects Vite: the build command is `npm run build` and the output folder
   is `dist`. No environment variables are needed.

Every push, including the daily content commit, makes Vercel build and deploy the site again.

`vercel.json` turns on `cleanUrls`, so the prerendered `game/{id}.html` is served at `/game/{id}`, and sends any
other path to `index.html` for the client-side router.

The Gemini key never goes on Vercel. The site only serves finished files and never calls Gemini. The key is used by
the pipeline only: on your machine through `.env`, and in GitHub Actions through the repository secret.
