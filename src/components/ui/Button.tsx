import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
}

const Button: React.FC<ButtonProps> = ({ className = "", variant = "primary", children, ...props }) => {
  const base = "relative inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { background: "var(--accent-color)", color: "var(--accent-contrast-text)", boxShadow: "0 0 0 3px var(--accent-color)33" },
    secondary: { background: "var(--surface)", color: "var(--foreground)", border: "1px solid var(--border-color)" },
    ghost: { background: "transparent", color: "var(--foreground)" },
    danger: { background: "#EF4444", color: "#FFFFFF" },
    outline: { background: "transparent", color: "var(--foreground)", border: "1px solid var(--border-color)" },
  };
  const style = { ...variantStyles[variant] };
  return (
    <button className={`${base} ${className}`} style={style} {...props}>
      {children}
    </button>
  );
};

export default Button;
