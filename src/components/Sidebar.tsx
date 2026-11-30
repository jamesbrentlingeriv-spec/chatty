import React, { useState, useMemo } from "react";
import { useApp } from "../context";
import Avatar from "./ui/Avatar";
import { Plus, ChevronDown, Settings2, Palette } from "lucide-react";

interface SidebarProps {
  openPanel: (type: "api" | "theme") => void;
  onOpenCharacterStudio: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ openPanel, onOpenCharacterStudio }) => {
  const { characters, chatThreads, setActiveChat, addChatThread } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCharacters, setExpandedCharacters] = useState<Set<string>>(new Set());

  const filteredCharacters = useMemo(() => {
    if (!searchQuery.trim()) return characters;
    return characters.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [characters, searchQuery]);

  const getChatThreadsForCharacter = (characterId: string) => {
    return chatThreads.filter(t => t.characterId === characterId).sort((a, b) => b.updatedAt - a.updatedAt);
  };

  const handleCharacterClick = (characterId: string) => {
    const threads = getChatThreadsForCharacter(characterId);
    if (threads.length > 0) {
      setActiveChat(threads[0].id);
    } else {
      const char = characters.find(c => c.id === characterId);
      if (char) {
        const newThread = { id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, characterId, title: char.name, messages: [], createdAt: Date.now(), updatedAt: Date.now() };
        addChatThread(newThread);
        setActiveChat(newThread.id);
      }
    }
    setExpandedCharacters(prev => new Set(prev).add(characterId));
  };

  const handleNewChat = (characterId: string) => {
    const char = characters.find(c => c.id === characterId);
    if (char) {
      const newThread = { id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, characterId, title: char.name, messages: [], createdAt: Date.now(), updatedAt: Date.now() };
      addChatThread(newThread);
      setActiveChat(newThread.id);
      setExpandedCharacters(prev => new Set(prev).add(characterId));
    }
  };

  const sidebarStyle: React.CSSProperties = {
    width: 280, minHeight: "100%",
    borderRight: `1px solid var(--border-color)`,
    background: `var(--background)`,
  };

  return (
    <aside style={sidebarStyle} className="flex flex-col flex-shrink-0">
      <div style={{ borderBottom: `1px solid var(--border-color)`, padding: 16 }}>
        <div className="flex items-center gap-2 mb-3">
          <Avatar name="C" image="/vite.svg" size={32} className="" />
          <span className="text-lg font-bold" style={{ color: "var(--foreground)" }}>Chatty</span>
        </div>
        <button onClick={onOpenCharacterStudio} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors font-medium text-sm" style={{ background: "var(--surface)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}>
          <Plus size={16} /> New Character
        </button>
      </div>
      <div style={{ borderBottom: `1px solid var(--border-color)`, padding: "8px 8px 8px 16px" }}>
        <div className="relative">
          <input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full px-2 py-1 text-xs rounded-md" style={{ background: "var(--surface)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2" style={{ minHeight: 0 }}>
        {filteredCharacters.length === 0 ? (
          <p className="text-xs text-center py-4" style={{ color: "var(--foreground-muted)" }}>No characters yet</p>
        ) : (
          filteredCharacters.map(character => {
            const isExpanded = expandedCharacters.has(character.id);
            const threads = getChatThreadsForCharacter(character.id);
            return (
              <div key={character.id} className="mb-1">
                <button onClick={() => handleCharacterClick(character.id)} className="w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-colors text-xs font-medium" style={{ color: "var(--foreground)" }}>
                  <span>{character.name}</span>
                  <ChevronDown size={12} className="transition-transform" style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(-90deg)" }} />
                </button>
                {isExpanded && threads.length > 0 && (
                  <div style={{ marginLeft: 8, borderLeft: `1px solid var(--border-color)`, paddingLeft: 8 }} className="mt-1">
                    {threads.map(thread => (
                      <button key={thread.id} onClick={() => setActiveChat(thread.id)} className="block w-full text-left px-2 py-1 text-xs rounded-md truncate w-full" style={{ color: "var(--foreground-muted)" }}>
                        {thread.title}
                      </button>
                    ))}
                    <button onClick={() => handleNewChat(character.id)} className="block w-full text-left px-2 py-1 text-xs rounded-md" style={{ color: "var(--foreground-muted)" }}>
                      + New Chat
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      <div style={{ borderTop: `1px solid var(--border-color)`, padding: 12 }} className="flex flex-col gap-2">
        <button onClick={() => openPanel("api")} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors" style={{ color: "var(--foreground)" }}>
          <Settings2 size={16} /> API & Model
        </button>
        <button onClick={() => openPanel("theme")} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors" style={{ color: "var(--foreground)" }}>
          <Palette size={16} /> Appearance
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
