import React, { useState } from "react";
import { useApp } from "../../context";
import { DEFAULT_MODELS, DEFAULT_SAMPLING } from "../../types";
import { Settings2, X, ChevronDown, ChevronUp } from "lucide-react";

const ModelSettingsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, updateSettings, setActiveModel } = useApp();
  const [customModel, setCustomModel] = useState(settings.customModel || "");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const model = settings.model;
  const customModelValue = customModel || settings.customModel;
  const effectiveModel = customModelValue || model || DEFAULT_MODELS[0].id;

  const handleSelectModel = (selectedId: string) => {
    if (selectedId.startsWith("custom/")) {
      setCustomModel(selectedId);
      setActiveModel({ id: selectedId, name: selectedId, description: "Custom" });
    } else {
      setCustomModel("");
      const found = DEFAULT_MODELS.find(m => m.id === selectedId);
      if (found) setActiveModel(found);
      else setActiveModel({ id: selectedId, name: selectedId, description: "Custom" });
    }
  };

  const selectValue = effectiveModel;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-md max-h-[85vh] rounded-xl border border-[var(--border-color)] flex flex-col" style={{ background: "var(--surface)", color: "var(--foreground)" }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid var(--border-color)` }}>
          <h2 className="font-semibold flex items-center gap-2 text-sm"><Settings2 size={16} /> API & Model Settings</h2>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ color: "var(--foreground-muted)" }}><X size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4" style={{ minHeight: 0 }}>
          <label className="block text-xs font-medium mb-2" style={{ color: "var(--foreground)" }}>OpenRouter API Key</label>
          <input type="password" value={settings.openrouterApiKey} onChange={e => updateSettings({ openrouterApiKey: e.target.value })} placeholder="sk-or-..." className="w-full px-3 py-2 text-sm rounded-lg mb-4" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
          <p className="text-xs mb-4" style={{ color: "var(--foreground-muted)" }}>Stored locally in your browser only.</p>

          <label className="block text-xs font-medium mb-2" style={{ color: "var(--foreground)" }}>Uncensored Model</label>
          <div className="relative mb-2">
            <select value={selectValue} onChange={e => handleSelectModel(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }}>
              <optgroup label="Curated Uncensored RP Models">
                {DEFAULT_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="Custom">
                {DEFAULT_MODELS.filter(m => m.id === effectiveModel).map(m => <option key={m.id} value={m.id}>{m.id} (Custom)</option>)}
              </optgroup>
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"><ChevronDown size={14} /></div>
          </div>
          <input type="text" value={customModel} onChange={e => setCustomModel(e.target.value)} placeholder="Or paste custom OpenRouter model slug (e.g. vendor/model-name)" className="w-full px-3 py-2 text-sm rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
          <p className="text-xs mt-2" style={{ color: "var(--foreground-muted)" }}>Selected: {effectiveModel}</p>

          <label className="block text-xs font-medium mt-4 mb-2" style={{ color: "var(--foreground)" }}>Memory / Scene Model</label>
          <input type="text" value={settings.utilityModel || ""} onChange={e => updateSettings({ utilityModel: e.target.value })} placeholder="Empty = use chat model" className="w-full px-3 py-2 text-sm rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
          <p className="text-xs mt-2" style={{ color: "var(--foreground-muted)" }}>Cheap model used for scene-state JSON &amp; rolling summary updates.</p>

          <button onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-2 text-xs font-medium mt-4" style={{ color: "var(--foreground)" }}>
            {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Advanced Sampler
          </button>
          {showAdvanced && (
            <div className="grid grid-cols-1 gap-3 mt-3">
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--foreground)" }}>Temperature</label>
                <input type="range" min={0} max={2} step={0.1} value={settings.samplingParams?.temperature ?? 0.85} onChange={e => updateSettings({ samplingParams: { ...(settings.samplingParams ?? DEFAULT_SAMPLING), temperature: Number(e.target.value) } })} className="w-full" />
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--foreground)" }}>Top P</label>
                <input type="range" min={0} max={1} step={0.05} value={settings.samplingParams?.topP ?? 0.95} onChange={e => updateSettings({ samplingParams: { ...(settings.samplingParams ?? DEFAULT_SAMPLING), topP: Number(e.target.value) } })} className="w-full" />
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--foreground)" }}>Frequency Penalty</label>
                <input type="range" min={0} max={2} step={0.1} value={settings.samplingParams?.frequencyPenalty ?? 0.2} onChange={e => updateSettings({ samplingParams: { ...(settings.samplingParams ?? DEFAULT_SAMPLING), frequencyPenalty: Number(e.target.value) } })} className="w-full" />
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--foreground)" }}>Presence Penalty</label>
                <input type="range" min={0} max={2} step={0.1} value={settings.samplingParams?.presencePenalty ?? 0.2} onChange={e => updateSettings({ samplingParams: { ...(settings.samplingParams ?? DEFAULT_SAMPLING), presencePenalty: Number(e.target.value) } })} className="w-full" />
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--foreground)" }}>Max Tokens</label>
                <input type="number" min={16} max={8192} value={settings.samplingParams?.maxTokens ?? 2048} onChange={e => updateSettings({ samplingParams: { ...(settings.samplingParams ?? DEFAULT_SAMPLING), maxTokens: Number(e.target.value) } })} className="w-full px-3 py-2 text-sm rounded-lg" style={{ background: "var(--background)", color: "var(--foreground)", border: `1px solid var(--border-color)` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelSettingsPanel;
