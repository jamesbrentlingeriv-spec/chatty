import React from "react";
import MessageBubble from "./MessageBubble";
import { Message } from "../types";

const MessageList: React.FC<{
  messages: Message[];
  model: any;
  samplingParams: any;
  isStreaming: boolean;
  isComposing: boolean;
  onStop: () => void;
  globalSystemPrompt: string;
  settings: any;
  chatThreads: any;
  activeChatId: string | null;
  setActiveChat: (id: string | null) => void;
  onRemoveMessage: (chatId: string, messageId: string) => void;
  onUpdateMessage: (chatId: string, messageId: string, content: string) => void;
}> = ({ messages }) => {
  return (
    <div style={{ paddingBottom: 80 }}>
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} isUser={msg.role === "user"} showAvatar={true} />
      ))}
      {messages.length === 0 && <p style={{ textAlign: "center", color: "var(--foreground-muted)", padding: 20 }}>Start the conversation by sending a message</p>}
    </div>
  );
};

export default MessageList;
