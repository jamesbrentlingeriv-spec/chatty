import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useApp } from "../context";
import { useOpenRouter } from "../hooks/useOpenRouter";
import MessageList from "./MessageList";
import Composer from "./Composer";
import Avatar from "./ui/Avatar";
import Tag from "./ui/Tag";
import { Menu } from "lucide-react";
import { DEFAULT_SAMPLING, DEFAULT_GLOBAL_SYSTEM_PROMPT, DEFAULT_MEMORY, DEFAULT_SCENE } from "../types";
import type { ChatMemory, Message, AppSettings } from "../types";
import { buildSystemPrompt } from "../utils/systemPrompt";
import { updateSceneState, updateMicroBeats, updateMacroArc } from "../memory/memoryUpdater";

// Layer 4: verbatim window = last 3 exchanges (6 messages).
const VERBATIM_WINDOW = 6;
// Layer 3 cadence: refresh micro beats every N user turns, macro arc every M.
const SUMMARY_CADENCE = 5;
const MACRO_CADENCE = 10;


export interface Model {
  id: string;
  name: string;
  description: string;
}

interface ChatStageProps {
  onToggleSidebar?: () => void;
  isMobile?: boolean;
}

const ChatStage: React.FC<ChatStageProps> = ({
  onToggleSidebar,
  isMobile = false,
}) => {
  const { settings, chatThreads, activeChatId, setActiveChat, addMessage, removeMessage, updateMessage, updateChatThread, characters } = useApp();
  const { streamChat, isStreaming, setIsStreaming, stop, reset } = useOpenRouter();
  const [isComposing, setIsComposing] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  const activeChat = useMemo(() => {
    if (!activeChatId) return null;
    return chatThreads.find(t => t.id === activeChatId) || null;
  }, [activeChatId, chatThreads]);

  const model = useMemo(() => {
    if (settings.customModel && settings.customModel.trim()) {
      return { id: settings.customModel, name: settings.customModel, description: "Custom" };
    }
    if (settings.model) return { id: settings.model, name: "Model", description: "" };
    return { id: "default", name: "Default", description: "" };
  }, [settings]);

  const messages = useMemo(() => activeChat ? activeChat.messages : [], [activeChat]);

  const toggleStop = () => {
    stop();
    setIsStreaming(false);
  };

  const fallbackComplete = async (content: string) => {
    setIsStreaming(false);
    setIsComposing(false);
    const fallbackMsg = { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2,8)}`, role: "assistant" as const, content, createdAt: Date.now() };
    addMessage(activeChatId || "", fallbackMsg);
  };

  const character = useMemo(() => {
    if (!activeChat) return null;
    const char = chatThreads.find(t => t.id === activeChatId);
    if (!char) return null;
    return characters.find(c => c.id === char.characterId) || null;
  }, [activeChat, chatThreads, activeChatId, characters]);

  const handleSendMessage = async (content: string) => {
    if (!content || !content.trim()) return;
    const userMsg = { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2,8)}`, role: "user" as const, content, createdAt: Date.now() };
    addMessage(activeChatId || "", userMsg);
    reset();
    setIsComposing(true);
    setIsStreaming(true);

    try {
      // activeChat.messages already includes userMsg here (context is re-rendered).
      const threadMessages: Message[] = activeChat ? activeChat.messages : [];
      const memory: ChatMemory | null = activeChat?.memory ?? null;

      // Layer 4: verbatim sliding window = last 3 exchanges.
      const recent = threadMessages.slice(-VERBATIM_WINDOW);

      // Bottom anchor: one-line state reminder injected right after the user's turn.
      const scene = memory?.scene ?? DEFAULT_SCENE;
      const characterName = character ? character.name : "Assistant";
      const reminder = `[System Reminder: You are ${characterName}. You are currently in ${scene.location} wearing ${scene.charOutfit}. Your mood is ${scene.charMood}. Respond strictly in character.]`;

      const apiHistory = recent.map(m => ({ role: m.role as "user" | "assistant", content: m.content }));
      apiHistory[apiHistory.length - 1].content += `\n\n${reminder}`;

      // Layers 1–3: persona anchor + scene state JSON + rolling summary.
      const systemPrompt = buildSystemPrompt(
        settings.globalSystemPrompt || DEFAULT_GLOBAL_SYSTEM_PROMPT,
        { character, memory: memory ?? DEFAULT_MEMORY, recentMessages: recent }
      );

      const apiMessages = [
        { role: "system", content: systemPrompt },
        ...apiHistory,
      ];

      await streamChat(
        apiMessages,
        model,
        settings.samplingParams || DEFAULT_SAMPLING,
        settings.openrouterApiKey || "",
        new AbortController().signal,
        {
          onToken: (token) => {
            const newMsg = { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2,8)}`, role: "assistant" as const, content: token, createdAt: Date.now() };
            addMessage(activeChatId || "", newMsg);
          },
          onError: (error) => { console.error("Stream error:", error); fallbackComplete(content); },
          onDone: () => { setIsStreaming(false); setIsComposing(false); },
        }
      );

      // Background memory updates (fire-and-forget, never block the UI).
      void persistMemoryUpdates(activeChatId!, threadMessages, memory ?? DEFAULT_MEMORY, settings, model.id);
    } catch (err) {
      console.error("Stream error:", err instanceof Error ? err.message : String(err));
      setIsStreaming(false);
      setIsComposing(false);
      fallbackComplete(content);
    }
  };

  /**
   * Persists the 4-layer memory stack for the active thread.
   * - Layer 2: scene state refreshed every turn.
   * - Layer 3: micro beats every SUMMARY_CADENCE user turns; macro arc every MACRO_CADENCE.
   */
  async function persistMemoryUpdates(
    chatId: string,
    messages: Message[],
    memory: ChatMemory,
    settings: AppSettings,
    chatModelId: string
  ): Promise<void> {
    try {
      const apiKey = settings.openrouterApiKey;
      if (!apiKey) return;

      const utilityModel = settings.utilityModel || chatModelId;

      // Layer 2: scene state every turn.
      const nextScene = await updateSceneState(memory.scene, messages.slice(-4), apiKey, utilityModel);
      let next: ChatMemory = { ...memory, scene: nextScene };

      const userTurns = messages.filter(m => m.role === "user").length;
      const windowStart = messages.length - VERBATIM_WINDOW;

      // Layer 3: micro beats (turns falling out of the verbatim window).
      if (userTurns % SUMMARY_CADENCE === 0 && windowStart > memory.lastSummarizedIndex) {
        const newTurns = messages.slice(memory.lastSummarizedIndex, windowStart);
        if (newTurns.length > 0) {
          const micro = await updateMicroBeats(next.microBeats, newTurns, apiKey, utilityModel);
          next = { ...next, microBeats: micro, lastSummarizedIndex: windowStart };
        }
      }

      // Layer 3: macro arc (full history).
      if (userTurns % MACRO_CADENCE === 0) {
        const macro = await updateMacroArc(next.macroArc, messages, apiKey, utilityModel);
        next = { ...next, macroArc: macro };
      }

      updateChatThread(chatId, { memory: next });
    } catch (e) {
      // Memory updates are non-fatal; the chat keeps working with defaults.
      console.error("Memory update failed:", e);
    }
  }

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const content = e.target instanceof HTMLTextAreaElement ? e.target.value : "";
      if (content && content.trim()) handleSendMessage(content);
    }
  }, [handleSendMessage]);

  useEffect(() => {
    messagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const handleNewChat = () => {
    if (activeChatId) setActiveChat(null);
  };

  const characterName = character ? character.name : "General Assistant";

  const bgImage = settings.chatBackgroundType === "image" ? `linear-gradient(to bottom, rgba(0,0,0,${settings.chatBackgroundDim / 100}), rgba(0,0,0,${settings.chatBackgroundDim / 100})), url(${settings.chatBackgroundImage})` : undefined;

  const rootStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    background: "transparent",
    backgroundImage: bgImage,
    backgroundSize: settings.chatBackgroundType === "image" ? "cover" : undefined,
    backgroundAttachment: "fixed",
  };

  return (
    <div className="flex flex-col h-full" style={rootStyle}>
      <header style={{ borderBottom: "1px solid var(--border-color)", padding: "12px 16px" }} className="flex items-center gap-3">
        <Avatar name={characterName} image={character ? character.avatarUrl : undefined} size={40} className="" />
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm truncate" style={{ color: "var(--foreground)" }}>{characterName}</h2>
          <div className="flex items-center gap-2">
            <Tag color="accent">{model.id}</Tag>
          </div>
        </div>
        {isMobile && (
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg transition-colors"
            style={{ background: "var(--surface)", color: "var(--foreground)", border: "1px solid var(--border-color)" }}
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
        )}
        <button onClick={handleNewChat} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{ background: "var(--surface)", color: "var(--foreground)", border: "1px solid var(--border-color)" }}>
          + New Chat
        </button>
      </header>
      <div ref={messagesRef} className="flex-1 overflow-y-auto">
        <MessageList
          messages={messages}
          model={model}
          samplingParams={settings.samplingParams}
          isStreaming={isStreaming}
          isComposing={isComposing}
          onStop={toggleStop}
          globalSystemPrompt={settings.globalSystemPrompt}
          settings={settings}
          chatThreads={chatThreads}
          activeChatId={activeChatId}
          setActiveChat={setActiveChat}
          onRemoveMessage={(chatId, messageId) => removeMessage(chatId, messageId)}
          onUpdateMessage={(chatId, messageId, content) => updateMessage(chatId, messageId, content)}
        />
      </div>
      <Composer
        isComposing={isComposing}
        isStreaming={isStreaming}
        onSend={handleSendMessage}
        onKeyDown={handleKeyDown}
        settings={settings}
        model={model}
      />
    </div>
  );
};

export default ChatStage;
