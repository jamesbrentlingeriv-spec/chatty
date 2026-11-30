import React, { useState, useRef } from "react";

const Composer: React.FC<{
  isComposing: boolean;
  isStreaming: boolean;
  onSend: (text: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  settings?: any;
  model?: any;
}> = ({ isComposing, isStreaming, onSend, onKeyDown }) => {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="flex items-end gap-2 px-4 py-2" style={{ background: "var(--surface)", borderTop: `1px solid var(--border-color)` }}>
        <div className="flex-1">
          <textarea ref={textareaRef} value={input} onChange={handleInput} onKeyDown={onKeyDown} placeholder={isComposing ? "AI is typing..." : "Send a message..."} rows={1} className="w-full px-3 py-2 text-sm rounded-lg resize-none focus:outline-none" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} disabled={isStreaming || isComposing} />
        </div>
        <button onClick={() => onSend(input)} className="p-2 rounded-lg transition-colors font-medium text-sm" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }} disabled={!input.trim()}>
          Send
        </button>
      </div>
  );
};

export default Composer;
