import { useState, useCallback } from "react";
import { Model } from "../types";

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export interface CharacterProfile {
  name: string;
  tagline: string;
  category: string;
  appearance: string;
  background: string;
  personality: string;
  fetishes: string;
  scenario: string;
  firstMessage: string;
}

const CHARACTER_SYSTEM_PROMPT = `You are a character design assistant. Given a user's description of a fictional character, generate a complete character profile in strict JSON format matching this exact schema:
{
  "name": string,
  "tagline": string,
  "category": string,
  "appearance": string,
  "background": string,
  "personality": string,
  "fetishes": string,
  "scenario": string,
  "firstMessage": string
}

Rules:
- Output ONLY valid JSON, no markdown fences, no explanation text.
- Keep all fields as plain text strings.
- If the user's description does not mention adult/intimate themes, set "fetishes" to an empty string.
- "firstMessage" should be an engaging opening line in character.
- "category" should be one of: Roleplay, Companion, Utility, Dark Fantasy, Sci-Fi, Horror, Romance, Comedy, Adventure, Other.

Generate based on the user's character idea below.`;

export const useCharacterGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateProfile = useCallback(
    async (
      description: string,
      model: Model,
      apiKey: string
    ): Promise<CharacterProfile | null> => {
      setIsGenerating(true);
      setError(null);
      try {
        const response = await fetch(OPENROUTER_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model.id,
            messages: [
              { role: "system", content: CHARACTER_SYSTEM_PROMPT },
              { role: "user", content: description },
            ],
            response_format: { type: "json_object" },
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 1500,
            stream: false,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "";
        const parsed = JSON.parse(content);

        return {
          name: String(parsed.name || "Generated Character"),
          tagline: String(parsed.tagline || ""),
          category: String(parsed.category || "Roleplay"),
          appearance: String(parsed.appearance || ""),
          background: String(parsed.background || ""),
          personality: String(parsed.personality || ""),
          fetishes: String(parsed.fetishes || ""),
          scenario: String(parsed.scenario || ""),
          firstMessage: String(parsed.firstMessage || "Hello!"),
        };
      } catch (err: any) {
        setError(err.message || "Failed to generate character profile");
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  return { generateProfile, isGenerating, error };
};

export default useCharacterGenerator;
