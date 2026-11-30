import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useApp } from "../context";
import { useOpenRouter } from "../hooks/useOpenRouter";
import MessageList from "./MessageList";
import Composer from "./Composer";
import Avatar from "./ui/Avatar";
import Tag from "./ui/Tag";
import { Menu } from "lucide-react";
import { DEFAULT_SAMPLING } from "../types";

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
  const { settings, chatThreads, activeChatId, setActiveChat, addMessage, removeMessage, updateMessage, characters } = useApp();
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

  const handleSendMessage = async (content: string) => {
    if (!content || !content.trim()) return;
    const userMsg = { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2,8)}`, role: "user" as const, content, createdAt: Date.now() };
    addMessage(activeChatId || "", userMsg);
    reset();
    setIsComposing(true);
    setIsStreaming(true);

    try {
      await streamChat(
        activeChat ? activeChat.messages.filter(m => m.role === "user") : [],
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
    } catch (err) {
      console.error("Stream error:", err instanceof Error ? err.message : String(err));
      setIsStreaming(false);
      setIsComposing(false);
      fallbackComplete(content);
    }
  };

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

  const character = useMemo(() => {
    if (!activeChat) return null;
    const char = chatThreads.find(t => t.id === activeChatId);
    if (!char) return null;
    return characters.find(c => c.id === char.characterId) || null;
  }, [activeChat, chatThreads, activeChatId, characters]);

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
