import React, { useState } from "react";
import { useApp } from "../../context";
import { Palette, X, Image, Droplet } from "lucide-react";
import { ACCENT_COLORS, ChatBackgroundType } from "../../types";

const ThemeSettingsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, updateSettings } = useApp();
  const [selectedImage, setSelectedImage] = useState(settings.chatBackgroundImage || "");

  const handleAccentSelect = (hex: string) => {
    updateSettings({ accentColor: hex, accentContrastText: hex.toLowerCase().replace("#", "") === "facc15" ? "#000000" : "#FFFFFF" });
  };

  const handleThemeToggle = () => updateSettings({ themeMode: settings.themeMode === "dark" ? "light" : "dark" });
  const handleBackgroundTypeChange = (type: ChatBackgroundType) => updateSettings({ chatBackgroundType: type });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-md max-h-[90vh] rounded-xl border border-[var(--border-color)] flex flex-col" style={{ background: "var(--surface)", color: "var(--foreground)" }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid var(--border-color)` }}>
          <h2 className="font-semibold flex items-center gap-2 text-sm"><Palette size={16} /> Appearance & Theme</h2>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ color: "var(--foreground-muted)" }}><X size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4" style={{ minHeight: 0 }}>
          {/* Theme Mode */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--foreground)" }}>Theme Mode</label>
            <button onClick={handleThemeToggle} className="px-3 py-2 rounded-lg border border-[var(--border-color)]" style={{ background: "var(--background)", color: "var(--foreground)" }}>
              Switch to {settings.themeMode === "dark" ? "Light" : "Dark"} Mode
            </button>
          </div>

          {/* Accent Color */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--foreground)" }}>Accent Color</label>
            <div className="flex gap-2 flex-wrap mb-2">
              {ACCENT_COLORS.map(c => (
                <button key={c.hex} onClick={() => handleAccentSelect(c.hex)} className={`w-8 h-8 rounded-full cursor-pointer border-2 border-white opacity-90 ${settings.accentColor === c.hex ? "ring-2 ring-offset-2" : ""}`} style={{ backgroundColor: c.hex }} title={c.name} />
              ))}
              <label className="w-8 h-8 rounded-full cursor-pointer border-2 border-white opacity-90" style={{ backgroundColor: settings.accentColor }}
                title="Custom" onClick={(() => {})}
              >
                <input type="color" value={settings.accentColor} onChange={e => handleAccentSelect(e.target.value)} className="w-full h-full cursor-pointer opacity-0" />
              </label>
            </div>
            <div className="flex items-center gap-2"><span className="text-xs" style={{ color: "var(--foreground-muted)" }}>Contrast text:</span> <span style={{ color: settings.accentContrastText }}>██</span> {settings.accentContrastText}</div>
          </div>

          {/* Chat Background */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--foreground)" }}>Chat Screen Background</label>
            <select value={settings.chatBackgroundType} onChange={e => handleBackgroundTypeChange(e.target.value as ChatBackgroundType)} className="w-full px-3 py-2 text-sm rounded-lg mb-3" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}>
              <option value="solid">Default Theme Solid</option>
              <option value="gradient">Obsidian Grid</option>
              <option value="midnight">Midnight Fade</option>
              <option value="image">Custom Image</option>
            </select>
            {settings.chatBackgroundType === "image" && (
              <div className="space-y-2">
                <input type="text" value={selectedImage} onChange={e => setSelectedImage(e.target.value)} placeholder="Paste image URL..." className="w-full px-3 py-2 text-sm rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-color)]" style={{ background: "var(--background)", color: "var(--foreground)", cursor: "pointer" }}>
                  <Image size={16} /> Upload Image
                  <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) { const url = URL.createObjectURL(f); setSelectedImage(url); } }} className="hidden" />
                </label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-color)]" style={{ background: "var(--background)", color: "var(--foreground)", cursor: "pointer" }}>
                  <Droplet size={16} /> Dim / Blur Overlay {settings.chatBackgroundDim}%
                  <input type="range" min={0} max={90} step={5} value={settings.chatBackgroundDim} onChange={e => updateSettings({ chatBackgroundDim: Number(e.target.value) })} className="ml-2" />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettingsPanel;
