import type { Character, ChatMemory, Message, SceneState } from "../types";
import { DEFAULT_SCENE } from "../types";

/**
 * Fills the {{placeholder}} tokens in a system-prompt template with data
 * from the active character, the tiered memory stack, and the verbatim window.
 *
 * Supported tokens: {{char}}, {{user}}, {{personality}}, {{scenario}},
 * {{relationship_status}}, {{current_mood}}, {{chat_history}}, {{summary}},
 * {{scene_state}}, {{subgenre}}, {{spice_level}}, {{hard_limits}}.
 * Unknown tokens are left untouched.
 *
 * Layer wiring:
 * - Layer 1 (Persona Anchor): handled by the raw template itself.
 * - Layer 2 (Live Scene State): injected via {{scene_state}} as JSON.
 * - Layer 3 (Rolling Summary): injected via {{summary}} (macro arc + micro beats).
 * - Layer 4 (Verbatim Window): injected via {{chat_history}} from `recentMessages`.
 */
export function buildSystemPrompt(
  template: string,
  opts: { character: Character | null; memory: ChatMemory | null; recentMessages: Message[] }
): string {
  const { character, memory, recentMessages } = opts;
  const scene: SceneState = memory?.scene ?? DEFAULT_SCENE;
  const sceneJson = JSON.stringify(scene, null, 2);
  const summaryParts = [memory?.macroArc, memory?.microBeats]
    .map(s => (s || "").trim())
    .filter(Boolean)
    .join("\n\n");
  const transcript = recentMessages
    .map(m => {
      const speaker = m.role === "user" ? "User" : m.role === "system" ? "System" : "Assistant";
      return `${speaker}: ${m.content}`;
    })
    .join("\n");

  const values: Record<string, string> = {
    "{{char}}": character?.name ?? "Assistant",
    "{{user}}": "User",
    "{{personality}}": character?.personality ?? "",
    "{{scenario}}": character?.scenario ?? "",
    "{{relationship_status}}": scene.relationshipStage,
    "{{current_mood}}": scene.charMood,
    "{{chat_history}}": transcript || "(The conversation has just begun.)",
    "{{summary}}": summaryParts || "(No summary yet.)",
    "{{scene_state}}": sceneJson,
    "{{subgenre}}": character?.category ?? "Romance",
    "{{spice_level}}": "Moderate",
    "{{hard_limits}}": "(None specified)",
  };

  let result = template;
  for (const [token, value] of Object.entries(values)) {
    result = result.split(token).join(value);
  }
  return result;
}
