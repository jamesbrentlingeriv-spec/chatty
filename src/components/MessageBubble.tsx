import React, { useState } from "react";
import { Message } from "../types";
import { Edit2, Trash2, Check } from "lucide-react";

type Props = {
  message: Message;
  isUser: boolean;
  showAvatar: boolean;
  onEdit?: (id: string, content: string) => void;
  onDelete?: (id: string) => void;
};

const MessageBubble: React.FC<Props> = ({ message, isUser, showAvatar, onEdit, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content);

  const handleSaveEdit = () => {
    if (onEdit) onEdit(message.id, editValue);
    setEditing(false);
  };

  const formatContent = (text: string): React.ReactElement[] => {
    const parts = text.split(/(\*[^\*]+\*|"[^"]+")/g);
    return parts.map((part, i) => {
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i} className="italic text-sm" style={{ color: "var(--foreground-muted)" }}>{part.slice(1, -1)}</em>;
      }
      if (part.startsWith("\"") && part.endsWith("\"")) {
        return <span key={i} style={{ color: "var(--foreground)" }}>{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} mb-4`}>
      {showAvatar && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm shrink-0" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }}>
          {isUser ? "U" : "C"}
        </div>
      )}
      <div className={`max-w-[70%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        {editing ? (
          <div className="flex gap-2">
            <textarea value={editValue} onChange={e => setEditValue(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg resize-none" style={{ background: "var(--surface)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
            <button onClick={handleSaveEdit} className="flex items-center justify-center" style={{ color: "var(--accent-color)" }}>
              <Check size={16} />
            </button>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-lg text-sm" style={{ background: isUser ? "var(--accent-color)" : "var(--surface)", color: isUser ? "var(--accent-contrast-text)" : "var(--foreground)", border: `1px solid ${isUser ? "var(--accent-color)" : "var(--border-color)"}` }}>
            {message.edited && <span className="text-xs opacity-60 ml-1">(edited)</span>}
            <div className="markdown-body">{formatContent(message.content)}</div>
          </div>
        )}
        <div className={`flex items-center gap-1 ${isUser ? "justify-end" : "justify-start"}`}>
          <button onClick={() => setEditing(!editing)} className="p-1 rounded hover:bg-opacity-50" style={{ color: "var(--foreground-muted)" }}>
            <Edit2 size={12} />
          </button>
          {onDelete && (
            <button onClick={() => onDelete(message.id)} className="p-1 rounded hover:bg-opacity-50" style={{ color: "var(--foreground-muted)" }}>
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
