import { config, logger } from '@igojs/server';

// L'IA de correction : un modèle open source hébergé chez OVH, appelé au format
// « chat completions » compatible OpenAI. Réglée par l'environnement :
//   AI_API_URL  l'adresse complète de /chat/completions
//   AI_API_KEY  le jeton d'accès
//   AI_MODEL    le nom du modèle
// Elle ne reçoit jamais le nom ni l'adresse de l'élève.

export interface Message {
  role: 'system' | 'user';
  content: string;
}

export class AiUnavailable extends Error {}

const TIMEOUT = 20_000;

const complete = async (messages: Message[]): Promise<string> => {
  const url = process.env.AI_API_URL;
  const key = process.env.AI_API_KEY;
  if (!url || !key || config.env === 'test') {
    throw new AiUnavailable('IA non configurée');
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      messages,
      temperature: 0,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) {
    throw new AiUnavailable(`IA en erreur ${response.status}`);
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new AiUnavailable('IA sans réponse');
  }
  return content;
};

// Les tests remplacent `complete` : l'IA est une dépendance externe
export const aiClient = { complete };

// Une réponse JSON de l'IA, avec une nouvelle tentative si la première échoue
export const askJson = async (messages: Message[]): Promise<Record<string, unknown>> => {
  let last: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const text = await aiClient.complete(messages);
      const json = text.match(/\{[\s\S]*\}/)?.[0];
      if (json) {
        return JSON.parse(json) as Record<string, unknown>;
      }
      last = new Error('réponse sans JSON');
    } catch (err) {
      last = err;
      if (err instanceof AiUnavailable && err.message === 'IA non configurée') {
        break;
      }
    }
  }
  logger.warn('ai unavailable', { error: String(last) });
  throw last instanceof AiUnavailable ? last : new AiUnavailable(String(last));
};
