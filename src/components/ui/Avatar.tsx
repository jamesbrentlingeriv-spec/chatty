import React from "react";

interface AvatarProps {
  name: string;
  image?: string;
  size?: number;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ name, image, size = 40, className = "" }) => {
  const style = { width: size, height: size };
  if (image) {
    return (
      <div className={`rounded-full overflow-hidden bg-slate-800 flex items-center justify-center shrink-0 ${className}`} style={style}>
        <img src={image} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }
  const initials = name
    .split(/[^a-zA-Z0-9]+/) 
    .filter(Boolean)
    .slice(0, 2)
    .map(s => s[0]?.toUpperCase())
    .join("");
  return (
    <div
      className={`rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-semibold text-white shrink-0 select-none ${className}`}
      style={style}
    >
      <span className="text-sm">{initials || "?"}</span>
    </div>
  );
};

export default Avatar;
