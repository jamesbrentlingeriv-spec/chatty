import React, { useState, useMemo, useEffect } from "react";
import { useApp } from "../context";
import Avatar from "./ui/Avatar";
import { Plus, Settings2, Palette, X, Search } from "lucide-react";

interface SidebarProps {
  openPanel: (type: "api" | "theme") => void;
  onOpenCharacterStudio: () => void;
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  openPanel,
  onOpenCharacterStudio,
  isOpen,
  onClose,
  isMobile,
}) => {
  const { characters, chatThreads, setActiveChat, addChatThread } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCharacters, setExpandedCharacters] = useState<Set<string>>(new Set());
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // On desktop: expand on hover, collapse on leave
  // On mobile: controlled by isOpen prop
  useEffect(() => {
    if (!isMobile) {
      setIsExpanded(isHovered);
    }
  }, [isHovered, isMobile]);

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

  // Close mobile drawer when clicking a character or thread
  const closeDrawerIfMobile = () => {
    if (isMobile) onClose();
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
    closeDrawerIfMobile();
  };

  const handleNewChat = (characterId: string) => {
    const char = characters.find(c => c.id === characterId);
    if (char) {
      const newThread = { id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, characterId, title: char.name, messages: [], createdAt: Date.now(), updatedAt: Date.now() };
      addChatThread(newThread);
      setActiveChat(newThread.id);
      setExpandedCharacters(prev => new Set(prev).add(characterId));
    }
    closeDrawerIfMobile();
  };

  const sidebarWidth = isMobile ? "100%" : 280;
  const maxWidth = isMobile ? "320px" : "280px";
  // Render character button (works for both collapsed and expanded)
  const renderCharacterButton = (character: any, isCollapsed: boolean) => {
    const isExpandedChar = expandedCharacters.has(character.id);
    const threads = getChatThreadsForCharacter(character.id);
    const hasThreads = threads.length > 0;

    if (isCollapsed) {
      return (
        <button
          key={character.id}
          onClick={() => handleCharacterClick(character.id)}
          title={character.name}
          className="flex items-center justify-center w-12 h-12 rounded-lg transition-all duration-200"
          style={{
            background: isExpandedChar ? "var(--accent-color)" : "transparent",
            color: isExpandedChar ? "var(--accent-contrast-text)" : "var(--foreground)",
            border: isExpandedChar ? "none" : "1px solid var(--border-color)",
          }}
        >
          <Avatar
            name={character.name[0] || "?"}
            image={character.avatarUrl}
            size={28}
            className=""
          />
        </button>
      );
    }

    return (
      <div key={character.id} className="mb-1">
        <button
          onClick={() => handleCharacterClick(character.id)}
          className="w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-colors text-xs font-medium"
          style={{ color: "var(--foreground)" }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Avatar name={character.name[0] || "?"} image={character.avatarUrl} size={28} className="flex-shrink-0" />
            <span className="truncate">{character.name}</span>
          </div>
          {hasThreads && (
            <div style={{ marginLeft: 8, borderLeft: `1px solid var(--border-color)`, paddingLeft: 8 }} className="mt-1 animate-slide-down">
              {threads.map(thread => (
                <button
                  key={thread.id}
                  onClick={() => {
                    setActiveChat(thread.id);
                    if (isMobile) onClose();
                  }}
                  className="block w-full text-left px-2 py-1 text-xs rounded-md truncate transition-colors"
                  style={{ color: "var(--foreground-muted)" }}
                >
                  {thread.title}
                </button>
              ))}
              <button
                onClick={() => handleNewChat(character.id)}
                className="block w-full text-left px-2 py-1 text-xs rounded-md transition-colors mt-1"
                style={{ color: "var(--foreground-muted)" }}
              >
                + New Chat
              </button>
            </div>
          )}
        </button>
      </div>
    );
  };
  // Desktop collapsed rail (72px) - show when not mobile and not expanded
  if (!isMobile && !isExpanded) {
    return (
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out"
        style={{
          width: 72,
          minHeight: "100%",
          borderRight: `1px solid var(--border-color)`,
          background: "var(--background)",
          overflow: "hidden",
        }}
      >
        {/* Header - Logo only */}
        <div
          style={{
            borderBottom: `1px solid var(--border-color)`,
            padding: "16px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Avatar name="C" image="/vite.svg" size={32} className="" />
        </div>

        {/* Search - collapsed icon */}
        <div style={{ borderBottom: `1px solid var(--border-color)`, padding: "8px 0" }}>
          <button
            className="flex items-center justify-center w-12 h-12 mx-auto rounded-lg transition-colors"
            style={{
              background: "transparent",
              color: "var(--foreground-muted)",
              border: "none",
            }}
            title="Search"
          >
            <Search size={18} />
          </button>
        </div>

        {/* Character list - collapsed */}
        <div className="flex-1 overflow-y-auto px-2" style={{ minHeight: 0 }}>
          {filteredCharacters.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-xs text-center px-2" style={{ color: "var(--foreground-muted)" }}>
                No characters
              </span>
            </div>
          ) : (
            filteredCharacters.map(character => renderCharacterButton(character, true))
          )}
        </div>

        {/* Footer - Settings icons only */}
        <div style={{ borderTop: `1px solid var(--border-color)`, padding: "12px 0" }} className="flex flex-col items-center gap-2">
          <button
            onClick={() => openPanel("api")}
            className="flex items-center justify-center w-12 h-12 rounded-lg transition-colors"
            style={{ color: "var(--foreground)", background: "transparent", border: "none" }}
            title="API & Model"
          >
            <Settings2 size={18} />
          </button>
          <button
            onClick={() => openPanel("theme")}
            className="flex items-center justify-center w-12 h-12 rounded-lg transition-colors"
            style={{ color: "var(--foreground)", background: "transparent", border: "none" }}
            title="Appearance"
          >
            <Palette size={18} />
          </button>
          <button
            onClick={onOpenCharacterStudio}
            className="flex items-center justify-center w-12 h-12 rounded-lg transition-colors"
            style={{ color: "var(--accent-color)", background: "transparent", border: "none" }}
            title="New Character"
          >
            <Plus size={18} />
          </button>
        </div>
      </aside>
    );
  }

  // Desktop expanded (280px) or Mobile drawer
  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-40 animate-fade-in"
          style={{ background: "rgba(0, 0, 0, 0.5)" }}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Drawer */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out ${isMobile ? `fixed top-0 left-0 z-50 h-full ${isOpen ? "translate-x-0" : "-translate-x-full"} animate-slide-in` : "relative"}`}
        style={{
          width: sidebarWidth,
          maxWidth,
          minHeight: "100%",
          borderRight: `1px solid var(--border-color)`,
          background: "var(--background)",
          boxShadow: isMobile ? "0 0 40px rgba(0, 0, 0, 0.4)" : "none",
        }}
        role={isMobile ? "dialog" : "complementary"}
        aria-label={isMobile ? "Sidebar menu" : "Character sidebar"}
      >
        {/* Header */}
        <div
          style={{
            borderBottom: `1px solid var(--border-color)`,
            padding: isMobile ? "16px 16px 12px" : "16px",
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Avatar name="C" image="/vite.svg" size={32} className="" />
              <span className="text-lg font-bold truncate" style={{ color: "var(--foreground)" }}>
                Chatty
              </span>
            </div>
            {isMobile && (
              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors flex-shrink-0"
                style={{ background: "var(--surface)", color: "var(--foreground)", border: "1px solid var(--border-color)" }}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <button
            onClick={onOpenCharacterStudio}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors font-medium text-sm"
            style={{
              background: "var(--accent-color)",
              color: "var(--accent-contrast-text)",
              border: "none",
            }}
          >
            <Plus size={16} /> New Character
          </button>
        </div>

        {/* Search */}
        <div
          style={{
            borderBottom: `1px solid var(--border-color)`,
            padding: isMobile ? "12px 16px" : "8px 12px 8px 16px",
          }}
        >
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2"
              size={16}
              style={{ color: "var(--foreground-muted)" }}
            />
            <input
              type="text"
              placeholder="Search characters..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg"
              style={{
                background: "var(--surface)",
                color: "var(--foreground)",
                border: `1px solid var(--border-color)`,
              }}
              aria-label="Search characters"
            />
          </div>
        </div>

        {/* Character list */}
        <div className="flex-1 overflow-y-auto" style={{ minHeight: 0, padding: isMobile ? "12px 16px" : "12px" }}>
          {filteredCharacters.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: "var(--foreground-muted)" }}>
              No characters yet. Create one to get started!
            </p>
          ) : (
            filteredCharacters.map(character => renderCharacterButton(character, false))
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: `1px solid var(--border-color)`,
            padding: isMobile ? "16px" : "12px",
          }}
          className="flex flex-col gap-2"
        >
          <button
            onClick={() => {
              openPanel("api");
              closeDrawerIfMobile();
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
            style={{ color: "var(--foreground)", background: "transparent", border: "none" }}
          >
            <Settings2 size={18} className="flex-shrink-0" />
            <span>API & Model</span>
          </button>
          <button
            onClick={() => {
              openPanel("theme");
              closeDrawerIfMobile();
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
            style={{ color: "var(--foreground)", background: "transparent", border: "none" }}
          >
            <Palette size={18} className="flex-shrink-0" />
            <span>Appearance</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
