import React, { useState, useCallback, useMemo } from "react";
import { useApp } from "../context";
import { useCharacterGenerator } from "../hooks/useCharacterGenerator";
import { X } from "lucide-react";
import { DEFAULT_MODELS } from "../types";

interface CharacterProfile {
  name: string;
  tagline: string;
  category: string;
  appearance: string;
  background: string;
  personality: string;
  fetishes: string;
  scenario: string;
  firstMessage: string;
}

const CharacterStudio: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addCharacter, settings } = useApp();
  const { generateProfile, isGenerating: genLoading, error: genError } = useCharacterGenerator();
  const [mode, setMode] = useState<"manual" | "ai" | null>(null);
  const [manual, setManual] = useState<CharacterProfile>({ name: "", tagline: "", category: "Roleplay", appearance: "", background: "", personality: "", fetishes: "", scenario: "", firstMessage: "" });
  const [description, setDescription] = useState("");
  const [generated, setGenerated] = useState(false);

  const activeModel = useMemo(() => {
    if (settings.customModel && settings.customModel.trim()) return { id: settings.customModel, name: settings.customModel, description: "Custom" };
    return DEFAULT_MODELS[0];
  }, [settings]);

  const handleGenerate = useCallback(async () => {
    if (!description?.trim()) return;
    const result = await generateProfile(description, activeModel, settings.openrouterApiKey || "");
    if (result) {
      setManual(result);
      setGenerated(true);
    }
  }, [activeModel, settings.openrouterApiKey, description, generateProfile]);

  const saveCharacter = () => {
    const newChar = { ...manual, id: `char-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, createdAt: Date.now(), updatedAt: Date.now(), systemPrompt: "" };
    addCharacter(newChar);
    onClose();
  };

  const renderManual = () => (
    <div className="flex flex-col h-full w-full" style={{ background: "var(--surface)", color: "var(--foreground)" }}>
      <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid var(--border-color)` }}>
        <h2 className="font-semibold flex items-center gap-2">Manual Builder</h2>
        <button onClick={() => setMode(null)} className="p-1 rounded" style={{ color: "var(--foreground-muted)" }}><X size={16} /></button>
      </div>
      <form className="p-6 space-y-3" onSubmit={e => { e.preventDefault(); saveCharacter(); }}>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Name</label>
          <input value={manual.name} onChange={e => setManual({ ...manual, name: e.target.value })} className="w-full px-3 py-2 rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Tagline</label>
            <input value={manual.tagline} onChange={e => setManual({ ...manual, tagline: e.target.value })} className="w-full px-3 py-2 rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Category</label>
            <select value={manual.category} onChange={e => setManual({ ...manual, category: e.target.value })} className="w-full px-3 py-2 rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}>
              <option value="Roleplay">Roleplay</option>
              <option value="Companion">Companion</option>
              <option value="Utility">Utility</option>
              <option value="Dark Fantasy">Dark Fantasy</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Horror">Horror</option>
              <option value="Romance">Romance</option>
              <option value="Comedy">Comedy</option>
              <option value="Adventure">Adventure</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Appearance</label>
          <textarea value={manual.appearance} onChange={e => setManual({ ...manual, appearance: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Background / Lore</label>
          <textarea value={manual.background} onChange={e => setManual({ ...manual, background: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Personality & Speech Style</label>
          <textarea value={manual.personality} onChange={e => setManual({ ...manual, personality: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Kinks / Fetishes & Intimate Preferences (optional)</label>
          <textarea value={manual.fetishes} onChange={e => setManual({ ...manual, fetishes: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>Scenario / Current Context</label>
          <textarea value={manual.scenario} onChange={e => setManual({ ...manual, scenario: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>First Message (Greeting)</label>
          <textarea value={manual.firstMessage} onChange={e => setManual({ ...manual, firstMessage: e.target.value })} className="w-full px-3 py-2 rounded-lg resize-none" rows={2} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode("ai")} className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ background: "var(--surface)", color: "var(--foreground)" }}>Switch to AI Generator</button>
          <button type="submit" className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }}>Save Character</button>
        </div>
      </form>
    </div>
  );

  const renderAI = () => (
    <div className="flex flex-col h-full w-full" style={{ background: "var(--surface)", color: "var(--foreground)" }}>
      <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid var(--border-color)` }}>
        <h2 className="font-semibold flex items-center gap-2">AI Auto-Generator (Magic Fill)</h2>
        <button onClick={() => setMode("manual")} className="p-1 rounded" style={{ color: "var(--foreground-muted)" }}><X size={16} /></button>
      </div>
      <div className="p-6">
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your character idea" className="w-full px-3 py-2 rounded-lg resize-none" rows={3} style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}></textarea>
        <button onClick={handleGenerate} disabled={genLoading || !description.trim()} className="w-full px-4 py-2 rounded-lg text-sm font-medium mt-3" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }}>
          {genLoading ? "Generating..." : "Generate Profile"}
        </button>
        {genError && <p className="mt-2 text-sm" style={{ color: "var(--foreground-muted)" }}>{genError}</p>}
        {generated && (
          <div className="mt-6 p-4 rounded-lg" style={{ background: "var(--surface)", border: "1px solid var(--border-color)" }}>
            <h3 className="font-medium mb-2" style={{ color: "var(--foreground)" }}>Generated Profile</h3>
            <p><strong>Name:</strong> {manual.name}</p>
            <p><strong>Tagline:</strong> {manual.tagline}</p>
            <p><strong>Category:</strong> {manual.category}</p>
            <p><strong>Appearance:</strong> {manual.appearance}</p>
            <p><strong>Background:</strong> {manual.background}</p>
            <p><strong>Personality:</strong> {manual.personality}</p>
            <p><strong>Fetishes / Preferences:</strong> {manual.fetishes || "(none specified)"}</p>
            <p><strong>Scenario:</strong> {manual.scenario}</p>
            <p><strong>First Message:</strong> {manual.firstMessage}</p>
            <div className="mt-4"><button onClick={saveCharacter} className="text-sm px-3 py-1 rounded" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }}>Save This Character</button></div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Backdrop layer */}
      <div
        className="fixed inset-0 z-50 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Modal content layer — sits above backdrop, catches its own clicks */}
      <div
        className="fixed inset-0 z-[51] flex items-center justify-center p-4"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--border-color)]"
          style={{ background: "var(--surface)", color: "var(--foreground)" }}
          onClick={e => e.stopPropagation()}
        >
          {mode === "manual" ? renderManual() : mode === "ai" ? renderAI() : (
            <div className="p-6 space-y-4">
              <button onClick={() => setMode("manual")} className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors" style={{ background: "var(--accent-color)", color: "var(--accent-contrast-text)" }}>Manual Builder</button>
              <button onClick={() => setMode("ai")} className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm" style={{ background: "var(--surface)", color: "var(--foreground)" }}>AI Auto-Generator</button>
              <p className="text-xs" style={{ color: "var(--foreground-muted)" }}>Create a character to chat with.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CharacterStudio;
