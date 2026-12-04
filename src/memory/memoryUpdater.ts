import type { Message, SceneState } from "../types";

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

async function openRouterChat(apiKey: string, model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      top_p: 0.9,
      frequency_penalty: 0.2,
      presence_penalty: 0.2,
      max_tokens: 700,
      stream: false,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenRouter error: ${res.status} - ${text}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

export async function updateSceneState(
  previous: SceneState,
  recentTurns: Message[],
  apiKey: string,
  model: string
): Promise<SceneState> {
  const turns = recentTurns.map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n");
  const systemPrompt = `You are a continuity tracker for a romantic roleplay. Analyze the latest exchange and update the character state JSON. If something hasn't changed (outfit, location), keep it exactly as before. Output ONLY valid JSON matching this schema: {"location": "...", "char_outfit": "...", "user_outfit": "...", "char_mood": "...", "relationship_stage": "...", "active_tension": "..."}. Do not add markdown fences.`;
  const userBlock = `Previous scene state:\n${JSON.stringify(previous)}\n\nLatest exchange:\n${turns}`;
  const raw = await openRouterChat(apiKey, model, [{ role: "system", content: systemPrompt }, { role: "user", content: userBlock }]);
  try {
    const parsed = JSON.parse(raw);
    return { ...previous, ...parsed };
  } catch {
    return previous;
  }
}

export async function updateMicroBeats(
  existing: string,
  newTurns: Message[],
  apiKey: string,
  model: string
): Promise<string> {
  const turns = newTurns.map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n");
  const prompt = `Summarize these new turns into 3–4 sentences covering the short-term beats. Write in present tense from an omniscient narrator. Keep under 100 words. Never omit what {{char}} and {{user}} are wearing, where they are physically located, or major emotional/romantic milestones (confessions, touches, conflicts).` + (existing ? `\n\nExisting beats to refine:\n${existing}` : "");
  const result = await openRouterChat(apiKey, model, [
    { role: "assistant", content: prompt },
    { role: "user", content: turns },
  ]);
  return result;
}

export async function updateMacroArc(
  existing: string,
  allMessages: Message[],
  apiKey: string,
  model: string
): Promise<string> {
  const fullText = allMessages
    .map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");
  const prompt = `Summarize the entire story so far into 2–3 sentences covering every message from Chat #1 to now. Present tense, omniscient narrator. Under 150 words. Include clothing, location, and major emotional/romantic milestones (confessions, touches, conflicts).` + (existing ? `\n\nExisting macro arc to refine:\n${existing}` : "");
  const result = await openRouterChat(apiKey, model, [
    { role: "assistant", content: prompt },
    { role: "user", content: fullText },
  ]);
  return result;
}
