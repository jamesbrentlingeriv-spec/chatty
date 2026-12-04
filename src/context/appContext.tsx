import React from "react";
import {
  Character,
  ChatThread,
  Message,
  Model,
  SamplingParams,
  AppSettings,
  DEFAULT_MODELS,
  DEFAULT_SAMPLING,
  DEFAULT_GLOBAL_SYSTEM_PROMPT,
  DEFAULT_CHARACTER,
} from "../types";

const INITIAL_SETTINGS: AppSettings = {
  openrouterApiKey: "",
  model: DEFAULT_MODELS[0].id,
  customModel: "",
  utilityModel: "",
  globalSystemPrompt: DEFAULT_GLOBAL_SYSTEM_PROMPT,
  themeMode: "dark",
  accentColor: "#2563EB",
  accentContrastText: "#FFFFFF",
  chatBackgroundType: "solid",
  chatBackgroundImage: "",
  chatBackgroundDim: 40,
  samplingParams: DEFAULT_SAMPLING,
};

const INITIAL_CHARACTERS: Character[] = [
  { ...DEFAULT_CHARACTER, id: "char-general", systemPrompt: "", createdAt: Date.now(), updatedAt: Date.now() } as Character,
];

const INITIAL_CHATS: ChatThread[] = [];

const UUID_KEY = "chatty-uuid-counter";
const getUUID = (): string => {
  let counter = (Number(localStorage.getItem(UUID_KEY) || 0) + 1);
  localStorage.setItem(UUID_KEY, String(counter).toString());
  return `chatty-${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

export interface AppContextType {
  settings: AppSettings;
  characters: Character[];
  chatThreads: ChatThread[];
  activeChatId: string | null;
  activeModel: Model;
  samplingParams: SamplingParams;
  globalSystemPrompt: string;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;
  addCharacter: (character: Omit<Character, "id" | "createdAt" | "updatedAt">) => void;
  updateCharacter: (id: string, partial: Partial<Character>) => void;
  removeCharacter: (id: string) => void;
  setActiveCharacter: (id: string | null) => void;
  addChatThread: (thread: Omit<ChatThread, "id" | "createdAt" | "updatedAt">) => void;
  updateChatThread: (id: string, partial: Partial<ChatThread>) => void;
  removeChatThread: (id: string) => void;
  renameChatThread: (id: string, title: string) => void;
  setActiveChat: (id: string | null) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateMessage: (chatId: string, messageId: string, content: string) => void;
  removeMessage: (chatId: string, messageId: string) => void;
  setActiveModel: (model: Model) => void;
  setCustomModel: (slug: string) => void;
  exportData: () => string;
  importData: (data: string) => void;
}

export const AppContext = React.createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = React.useState<AppSettings>(INITIAL_SETTINGS);
  const [characters, setCharactersState] = React.useState<Character[]>(INITIAL_CHARACTERS);
  const [chatThreads, setChatThreadsState] = React.useState<ChatThread[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = React.useState<string | null>(null);
  const [activeModel, setActiveModelState] = React.useState<Model>(DEFAULT_MODELS[0]);

  React.useEffect(() => {
    try { localStorage.setItem("chattySettings", JSON.stringify(settings)); } catch {}
  }, [settings]);
  React.useEffect(() => {
    try { localStorage.setItem("chattyCharacters", JSON.stringify(characters)); } catch {}
  }, [characters]);
  React.useEffect(() => {
    try { localStorage.setItem("chattyChatThreads", JSON.stringify(chatThreads)); } catch {}
  }, [chatThreads]);

  const samplingParams = settings.samplingParams || DEFAULT_SAMPLING;
  const globalSystemPrompt = settings.globalSystemPrompt || DEFAULT_GLOBAL_SYSTEM_PROMPT;

  const activeCharacterId = activeChatId ? chatThreads.find(t => t.id === activeChatId)?.characterId : null;
  void activeCharacterId;
  const updateSettings = (partial: Partial<AppSettings>) => setSettingsState(prev => ({ ...prev, ...partial }));
  const resetSettings = () => setSettingsState({ ...INITIAL_SETTINGS });

  const addCharacter = (character: Omit<Character, "id" | "createdAt" | "updatedAt">) => {
    const id = getUUID();
    setCharactersState(prev => [...prev, { ...character, id, createdAt: Date.now(), updatedAt: Date.now() }]);
  };

  const updateCharacter = (id: string, partial: Partial<Character>) => {
    setCharactersState(prev => prev.map(c => (c.id === id ? { ...c, ...partial, updatedAt: Date.now() } : c)));
  };

  const removeCharacter = (id: string) => {
    setCharactersState(prev => prev.filter(c => c.id !== id));
    setChatThreadsState(prev => prev.filter(t => t.characterId !== id));
    if (activeChatId === id) setActiveChatId(null);
  };

  const setActiveCharacter = (_id: string | null) => {
    setActiveChatId(null);
  };

  const addChatThread = (thread: Omit<ChatThread, "id" | "createdAt" | "updatedAt">) => {
    const id = getUUID();
    setChatThreadsState(prev => [...prev, { ...thread, id, createdAt: Date.now(), updatedAt: Date.now() }]);
  };

  const updateChatThread = (id: string, partial: Partial<ChatThread>) => {
    setChatThreadsState(prev => prev.map(t => (t.id === id ? { ...t, ...partial, updatedAt: Date.now() } : t)));
  };

  const removeChatThread = (id: string) => {
    setChatThreadsState(prev => prev.filter(t => t.id !== id));
    if (activeChatId === id) setActiveChatId(null);
  };

  const renameChatThread = (id: string, title: string) => updateChatThread(id, { title });

  const setActiveChat = (id: string | null) => setActiveChatId(id);

  const addMessage = (chatId: string, message: Message) => {
    setChatThreadsState(prev =>
      prev.map(t =>
        t.id === chatId
          ? { ...t, messages: t.messages.length === 0 ? [message] : [...t.messages, message], updatedAt: Date.now() }
          : t
      )
    );
  };

  const updateMessage = (chatId: string, messageId: string, content: string) => {
    setChatThreadsState(prev =>
      prev.map(t =>
        t.id === chatId
          ? { ...t, messages: t.messages.map(m => (m.id === messageId ? { ...m, content, edited: true } : m)), updatedAt: Date.now() }
          : t
      )
    );
  };

  const removeMessage = (chatId: string, messageId: string) => {
    setChatThreadsState(prev =>
      prev.map(t => (t.id === chatId ? { ...t, messages: t.messages.filter(m => m.id !== messageId), updatedAt: Date.now() } : t))
    );
  };

  const setActiveModel = (model: Model) => {
    setActiveModelState(model);
    setSettingsState(prev => ({ ...prev, model: model.id, customModel: "" }));
  };

  const setCustomModel = (slug: string) => {
    setSettingsState(prev => ({ ...prev, customModel: slug }));
    const model = DEFAULT_MODELS.find(m => m.id === slug);
    if (model) setActiveModelState(model);
  };

  const exportData = () => JSON.stringify({ settings, characters, chatThreads }, null, 2);
  const importData = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.settings) setSettingsState(parsed.settings);
      if (parsed.characters) setCharactersState(parsed.characters);
      if (parsed.chatThreads) setChatThreadsState(parsed.chatThreads);
      setActiveChatId(null);
    } catch (e) {
      console.error("Failed to import data", e);
    }
  };

  const value: AppContextType = {
    settings,
    characters,
    chatThreads,
    activeChatId,
    activeModel,
    samplingParams,
    globalSystemPrompt,
    updateSettings,
    resetSettings,
    addCharacter,
    updateCharacter,
    removeCharacter,
    setActiveCharacter,
    addChatThread,
    updateChatThread,
    removeChatThread,
    renameChatThread,
    setActiveChat,
    addMessage,
    updateMessage,
    removeMessage,
    setActiveModel,
    setCustomModel,
    exportData,
    importData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
