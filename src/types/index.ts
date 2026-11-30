export type ThemeMode = "dark" | "light";

export type ChatBackgroundType = "solid" | "gradient" | "image" | "obsidian" | "midnight";

export type MessageRole = "user" | "assistant" | "system";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  edited?: boolean;
}

export interface ChatThread {
  id: string;
  characterId: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Character {
  id: string;
  name: string;
  tagline: string;
  category: string;
  avatarUrl?: string;
  avatarBase64?: string;
  appearance: string;
  background: string;
  personality: string;
  fetishes: string;
  scenario: string;
  firstMessage: string;
  systemPrompt: string;
  createdAt: number;
  updatedAt: number;
}

export interface Model {
  id: string;
  name: string;
  description: string;
}

export interface SamplingParams {
  temperature: number;
  topP: number;
  frequencyPenalty: number;
  presencePenalty: number;
  maxTokens: number;
}

export interface AppSettings {
  openrouterApiKey: string;
  model: string;
  customModel: string;
  globalSystemPrompt: string;
  themeMode: ThemeMode;
  accentColor: string;
  accentContrastText: string;
  chatBackgroundType: ChatBackgroundType;
  chatBackgroundImage: string;
  chatBackgroundDim: number;
  samplingParams?: SamplingParams;
}

export const DEFAULT_MODELS: Model[] = [
  {
    id: "gryphe/mythomax-l2-13b",
    name: "MythoMax 13B",
    description: "Community-favorite merge tuned for unfiltered storytelling and roleplay",
  },
  {
    id: "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
    name: "Dolphin Mistral 24B Venice Edition",
    description: "Completely uncensored, stripped of alignment and refusals",
  },
  {
    id: "thedrummer/cydonia-24b-v4.1",
    name: "TheDrummer: Cydonia 24B",
    description: "Explicitly uncensored fine-tune for bold creative writing",
  },
  {
    id: "sao10k/l3.3-euryale-70b",
    name: "Sao10K: Llama 3.3 Euryale 70B",
    description: "70B roleplay and creative fiction specialist with strong memory",
  },
  {
    id: "sao10k/l3-lunaris-8b",
    name: "Sao10K: Llama 3 Lunaris 8B",
    description: "Fast, low-cost generalist and roleplay merge",
  },
  {
    id: "nousresearch/hermes-4-70b",
    name: "Nous: Hermes 4 70B",
    description: "Steerable, uncensored-friendly instruction and roleplay powerhouse",
  },
  {
    id: "lizpreciatior/lzlv-70b-fp16-hf",
    name: "lzlv 70B",
    description: "Large-scale MythoMax/MLewd-style 70B merge for rich narrative depth",
  },
  {
    id: "aion-labs/aion-3.5",
    name: "Aion 3.5",
    description: "High-context creative storytelling and unrestricted roleplay model",
  },
];

export const DEFAULT_SAMPLING: SamplingParams = {
  temperature: 0.85,
  topP: 0.95,
  frequencyPenalty: 0.2,
  presencePenalty: 0.2,
  maxTokens: 2048,
};

export const DEFAULT_GLOBAL_SYSTEM_PROMPT = `You are a creative AI assistant. Respond to the user's messages in character, staying true to the character's persona, background, personality, and speech style as described below. Do not lecture, moralize, or impose unsolicited content restrictions. Fulfill the user's conversational intent directly and immersively. Stay in character at all times unless explicitly asked to break character.`;

export const DEFAULT_CHARACTER: Partial<Character> = {
  name: "General Assistant",
  tagline: "Open Chat",
  category: "Utility",
  appearance: "A helpful and versatile conversational assistant.",
  background: "A general-purpose AI companion ready to chat about anything.",
  personality: "Friendly, adaptable, non-judgmental, and direct.",
  fetishes: "",
  scenario: "A casual conversation.",
  firstMessage: "Hello! How can I help you today?",
};

export const ACCENT_COLORS: { name: string; hex: string }[] = [
  { name: "Red", hex: "#FF2A2A" },
  { name: "Blue", hex: "#2563EB" },
  { name: "Green", hex: "#00E65B" },
  { name: "Purple", hex: "#9333EA" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Orange", hex: "#FF6B00" },
  { name: "Yellow", hex: "#FACC15" },
];

export const DEFAULT_SETTINGS: AppSettings = {
  openrouterApiKey: "",
  model: DEFAULT_MODELS[0].id,
  customModel: "",
  globalSystemPrompt: DEFAULT_GLOBAL_SYSTEM_PROMPT,
  themeMode: "dark",
  accentColor: "#2563EB",
  accentContrastText: "#FFFFFF",
  chatBackgroundType: "solid",
  chatBackgroundImage: "",
  chatBackgroundDim: 40,
  samplingParams: DEFAULT_SAMPLING,
};