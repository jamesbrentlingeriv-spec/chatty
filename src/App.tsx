import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context";
import Sidebar from "./components/Sidebar";
import ChatStage from "./components/ChatStage";
import ModelSettingsPanel from "./components/panels/ModelSettingsPanel";
import ThemeSettingsPanel from "./components/panels/ThemeSettingsPanel";
import CharacterStudio from "./components/CharacterStudio";

export type PanelType = "api" | "theme" | null;

const Shell: React.FC = () => {
  const { settings } = useApp();
  const [panel, setPanel] = useState<PanelType>(null);
  const [characterStudioOpen, setCharacterStudioOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const togglePanel = (type: Exclude<PanelType, null>) => {
    setPanel(prev => (prev === type ? null : type));
  };
  const closePanel = () => setPanel(null);

  // Track mobile breakpoint
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const accentColor = settings.accentColor || "#2563EB";
  const themeMode = settings.themeMode;
  const accentContrast = settings.accentColor
    ? (settings.accentColor.toLowerCase().replace("#", "") === "facc15" ? "#000000" : settings.accentContrastText)
    : "#FFFFFF";

  const chatBackground = React.useMemo(() => {
    if (settings.chatBackgroundType === "image" && settings.chatBackgroundImage) {
      const dim = settings.chatBackgroundDim / 100;
      return {
        backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,${dim}), rgba(0,0,0,${dim})), url(${settings.chatBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      } as React.CSSProperties;
    }
    if (settings.chatBackgroundType === "gradient") {
      return { background: "linear-gradient(to bottom, #000000, #0a0a12)" } as React.CSSProperties;
    }
    if (settings.chatBackgroundType === "obsidian") {
      return { background: "linear-gradient(135deg, #050505 0%, #111827 50%, #050505 100%)" } as React.CSSProperties;
    }
    if (settings.chatBackgroundType === "midnight") {
      return { background: "linear-gradient(to bottom, #000000, #12071f)" } as React.CSSProperties;
    }
    const bg = themeMode === "dark" ? "#000000" : "#FFFFFF";
    return { background: bg } as React.CSSProperties;
  }, [settings.chatBackgroundType, settings.chatBackgroundImage, settings.chatBackgroundDim, themeMode]);

  const rootStyle: React.CSSProperties = {
    background: themeMode === "dark" ? "#000000" : "#FFFFFF",
    backgroundImage: settings.chatBackgroundType === "image" && settings.chatBackgroundImage ? chatBackground.backgroundImage : undefined,
    backgroundSize: settings.chatBackgroundType === "image" ? "cover" : undefined,
    backgroundPosition: settings.chatBackgroundType === "image" ? "center" : undefined,
    backgroundAttachment: "fixed",
    color: themeMode === "dark" ? "#FFFFFF" : "#0F172A",
    ["--background" as string]: themeMode === "dark" ? "#000000" : "#FFFFFF",
    ["--surface" as string]: themeMode === "dark" ? "#0D0D0D" : "#F4F4F5",
    ["--foreground" as string]: themeMode === "dark" ? "#FFFFFF" : "#0F172A",
    ["--foreground-muted" as string]: themeMode === "dark" ? "#A3A3A3" : "#52525B",
    ["--border-color" as string]: themeMode === "dark" ? "#262626" : "#E4E4E7",
    ["--hover" as string]: themeMode === "dark" ? "#1A1A1A" : "#F0F0F1",
    ["--accent-color" as string]: accentColor,
    ["--accent-contrast-text" as string]: accentContrast,
  };

  const contentBackground: React.CSSProperties =
    settings.chatBackgroundType === "image" && settings.chatBackgroundImage
      ? {
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,${settings.chatBackgroundDim / 100}), rgba(0,0,0,${settings.chatBackgroundDim / 100}))`,
          backgroundSize: "cover",
        }
      : { background: themeMode === "dark" ? "#000000" : "#FFFFFF" };

  return (
    <div className={`h-full w-full flex overflow-hidden ${sidebarOpen && isMobile ? "overflow-hidden" : ""}`} style={rootStyle}>
      <Sidebar
        openPanel={togglePanel}
        onOpenCharacterStudio={() => setCharacterStudioOpen(true)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isMobile={isMobile}
      />
      <main className="flex-1 flex flex-col min-w-0" style={contentBackground}>
        <ChatStage onToggleSidebar={() => setSidebarOpen(true)} isMobile={isMobile} />
      </main>
      {panel === "api" && <ModelSettingsPanel onClose={closePanel} />}
      {panel === "theme" && <ThemeSettingsPanel onClose={closePanel} />}
      {characterStudioOpen && <CharacterStudio onClose={() => setCharacterStudioOpen(false)} />}
    </div>
  );
};

const App: React.FC = () => (
  <AppProvider>
    <Shell />
  </AppProvider>
);

export default App;