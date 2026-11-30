import React from "react";

interface TagProps {
  children: React.ReactNode;
  color?: "accent" | "green" | "amber" | "purple";
  className?: string;
}

const Tag: React.FC<TagProps> = ({ children, color = "accent", className = "" }) => {
  const getStyle = (c: string): React.CSSProperties => {
    const base = { background: "transparent", color: "var(--foreground)", border: "1px solid var(--border-color)" };
    switch (c) {
      case "accent":
        return { ...base, background: "color-mix(in srgb, var(--accent-color) 15%, transparent)", color: "var(--accent-color)", border: "1px solid color-mix(in srgb, var(--accent-color) 40%, transparent)" };
      case "green":
        return { ...base, background: "rgba(34, 197, 94, 0.15)", color: "#22C55E", border: "rgba(34, 197, 94, 0.4)" };
      case "amber":
        return { ...base, background: "rgba(245, 158, 11, 0.15)", color: "#F59E0B", border: "rgba(245, 158, 11, 0.4)" };
      case "purple":
        return { ...base, background: "rgba(168, 85, 247, 0.15)", color: "#A855F7", border: "rgba(168, 85, 247, 0.4)" };
      default:
        return base;
    }
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${className}`} style={getStyle(color)}>{children}</span>;
};

export default Tag;
