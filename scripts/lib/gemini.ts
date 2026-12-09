// GEMINI CLIENT
// Sends one request at a time to the Gemini API and gives back its JSON answer as text. It keeps to the free tier:
// requests are spaced apart, and a rate-limited or overloaded request waits and is tried again. Once the retries
// run out, the quota is treated as used up, and every later request in the run fails at once instead of waiting.

import { ApiError, GoogleGenAI } from "@google/genai";
import { GEMINI_MAX_RETRIES, GEMINI_MIN_INTERVAL_MS, GEMINI_MODEL, GEMINI_RETRY_WAIT_MS } from "../config.ts";

// One request: the standing instructions, the prompt, and the JSON schema the answer must follow.
export interface GenerateRequest {
  instructions: string;
  prompt: string;
  schema: object;
}

// Gives the answer to a request as JSON text. Tests pass their own, so they never call Gemini.
export type Generate = (request: GenerateRequest) => Promise<string>;

// Thrown once the retries run out, so the run can stop instead of analysing games it cannot write.
export class QuotaUsedUpError extends Error {}

// Rate limits, and server errors that usually pass, such as an overloaded model.
const RETRYABLE_STATUSES = [429, 500, 503];

export class GeminiClient {
  private readonly ai: GoogleGenAI;
  private lastRequestAt = 0;
  private quotaUsedUp = false;

  constructor(apiKey: string | undefined) {
    this.ai = new GoogleGenAI({ apiKey: requireApiKey(apiKey) });
  }

  readonly generate: Generate = async (request) => {
    if (this.quotaUsedUp) throw new QuotaUsedUpError("The Gemini quota is used up for this run.");
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.send(request);
      } catch (error) {
        if (!isRetryable(error)) throw error;
        if (attempt === GEMINI_MAX_RETRIES) throw this.giveUp(error as ApiError);
        console.warn(`Gemini answered ${(error as ApiError).status}, waiting ${GEMINI_RETRY_WAIT_MS / 1000} s.`);
        await wait(GEMINI_RETRY_WAIT_MS);
      }
    }
  };

  private async send(request: GenerateRequest): Promise<string> {
    await wait(this.lastRequestAt + GEMINI_MIN_INTERVAL_MS - Date.now());
    this.lastRequestAt = Date.now();
    const response = await this.ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: request.prompt,
      config: {
        systemInstruction: request.instructions,
        responseMimeType: "application/json",
        responseJsonSchema: request.schema,
      },
    });
    return requireText(response.text);
  }

  private giveUp(error: ApiError): QuotaUsedUpError {
    this.quotaUsedUp = true;
    return new QuotaUsedUpError(`Gemini kept answering ${error.status}, so the quota is treated as used up: ${error.message}`);
  }
}

function requireApiKey(apiKey: string | undefined): string {
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set. Add it to .env, or run with --no-ai.");
  return apiKey;
}

function requireText(text: string | undefined): string {
  if (!text) throw new Error("Gemini gave an empty answer.");
  return text;
}

function isRetryable(error: unknown): boolean {
  return error instanceof ApiError && RETRYABLE_STATUSES.includes(error.status);
}

// A wait of zero or less returns at once.
function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, milliseconds)));
}
