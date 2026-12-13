import { z } from 'zod';

/**
 * A small, cheap model is enough: the model only classifies one short message into a fixed
 * shape. Times, prices and replies are computed in code, so they cost no tokens.
 */
const DEFAULT_MODEL = 'gpt-4.1-mini';
const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

type Provider = { apiKey?: string; baseUrl?: string; model?: string };

export type ModelCall = {
  system: string;
  prompt: string;
  /** The single function the model must answer through; its arguments are the answer. */
  tool: { name: string; description: string; schema: Record<string, unknown> };
  maxTokens: number;
};
export type ModelAnswer = {
  model: string;
  input: unknown;
  inputTokens: number;
  outputTokens: number;
};

export class AiUnavailable extends Error {}

const responseSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({
        tool_calls: z
          .array(z.object({ function: z.object({ name: z.string(), arguments: z.string() }) }))
          .optional(),
      }),
    }),
  ),
  usage: z.object({ prompt_tokens: z.number(), completion_tokens: z.number() }),
});

const TIMEOUT_MS = 20_000;

/** A timeout or a dropped connection is the service being unavailable, not a bug. */
async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (cause) {
    throw new AiUnavailable('The AI service could not be reached.', { cause });
  }
}

function parseArguments(text: string | undefined): unknown {
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    // Malformed output is treated like any other invalid answer: the caller shows the manual path.
    return undefined;
  }
}

/**
 * One server-side call that must answer through one function, so the reply is structured
 * data rather than free text. The caller still validates the answer: this only fetches it.
 */
export async function callModel(call: ModelCall, provider: Provider = {}): Promise<ModelAnswer> {
  const apiKey = provider.apiKey ?? process.env.AI_API_KEY;
  const model = provider.model || process.env.AI_MODEL || DEFAULT_MODEL;
  // Any provider that speaks this request format works, such as a free tier for the demo.
  const baseUrl = provider.baseUrl || process.env.AI_BASE_URL || DEFAULT_BASE_URL;
  if (!apiKey) throw new AiUnavailable('AI_API_KEY is not set.');
  const response = await send(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_completion_tokens: call.maxTokens,
      messages: [
        { role: 'system', content: call.system },
        { role: 'user', content: call.prompt },
      ],
      tools: [
        {
          type: 'function',
          function: {
            name: call.tool.name,
            description: call.tool.description,
            parameters: call.tool.schema,
          },
        },
      ],
      tool_choice: { type: 'function', function: { name: call.tool.name } },
    }),
  });
  if (!response.ok) throw new AiUnavailable(`The AI service answered ${response.status}.`);
  const body = responseSchema.parse(await response.json());
  const answer = body.choices[0]?.message.tool_calls?.find(
    (toolCall) => toolCall.function.name === call.tool.name,
  );
  return {
    model,
    input: parseArguments(answer?.function.arguments),
    inputTokens: body.usage.prompt_tokens,
    outputTokens: body.usage.completion_tokens,
  };
}
