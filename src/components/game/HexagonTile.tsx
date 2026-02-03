import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DifficultyLevel = "easy" | "medium" | "hard";

interface HexagonTileProps {
  difficulty: DifficultyLevel;
  title?: string;
  description?: string;
  overlay?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  rotated?: boolean; // Rotate hexagon 60 degrees (flat-top instead of pointy-top)
}

const difficultyLabels: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export function HexagonTile({
  difficulty,
  title,
  description,
  overlay,
  onClick,
  disabled = false,
  className,
  rotated = false,
}: HexagonTileProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Tooltip */}
      {showTooltip && !disabled && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-slate-900 text-white text-sm px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
            <p className="font-semibold">
              {title || `${difficultyLabels[difficulty]} Question`}
            </p>
            {description && (
              <p className="text-slate-300 text-xs mt-1">{description}</p>
            )}
            <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-slate-900" />
          </div>
        </div>
      )}

      {/* Hexagon Container */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={cn(
          "relative w-20 h-[92px] transition-all duration-200",
          !disabled &&
            "cursor-pointer hover:scale-110 hover:-translate-y-1 active:scale-95",
          disabled && "opacity-50 cursor-not-allowed",
        )}
        style={rotated ? { transform: "rotate(30deg)" } : undefined}
      >
        {/* Hexagon SVG with inner shadow */}
        <svg viewBox="0 0 100 115" className="w-full h-full drop-shadow-lg">
          <defs>
            {/* Gradient for the hexagon fill */}
            <linearGradient
              id={`hex-gradient-${difficulty}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              {difficulty === "easy" && (
                <>
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f97316" />
                </>
              )}
              {difficulty === "medium" && (
                <>
                  <stop offset="0%" stopColor="#f472b6" />
                  <stop offset="100%" stopColor="#c026d3" />
                </>
              )}
              {difficulty === "hard" && (
                <>
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </>
              )}
            </linearGradient>

            {/* Inner shadow filter */}
            <filter
              id={`inner-shadow-${difficulty}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feComponentTransfer in="SourceAlpha">
                <feFuncA type="table" tableValues="1 0" />
              </feComponentTransfer>
              <feGaussianBlur stdDeviation="4" />
              <feOffset dx="0" dy="4" result="offsetblur" />
              <feFlood floodColor="rgba(0,0,0,0.5)" result="color" />
              <feComposite in2="offsetblur" operator="in" />
              <feComposite in2="SourceAlpha" operator="in" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode />
              </feMerge>
            </filter>

            {/* Clip path for hexagon shape */}
            <clipPath id="hex-clip">
              <polygon points="50,0 100,28.75 100,86.25 50,115 0,86.25 0,28.75" />
            </clipPath>
          </defs>

          {/* Main hexagon with gradient and inner shadow */}
          <polygon
            points="50,0 100,28.75 100,86.25 50,115 0,86.25 0,28.75"
            fill={`url(#hex-gradient-${difficulty})`}
            filter={`url(#inner-shadow-${difficulty})`}
            stroke="rgba(0,0,0,0.3)"
            strokeWidth="2"
          />

          {/* Highlight at top for 3D effect */}
          <polygon
            points="50,5 92,30 92,40 50,20 8,40 8,30"
            fill="rgba(255,255,255,0.3)"
            clipPath="url(#hex-clip)"
          />
        </svg>

        {/* Overlay content (icon/image) */}
        {overlay && (
          <div
            className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
            style={rotated ? { transform: "rotate(-30deg)" } : undefined}
          >
            {overlay}
          </div>
        )}
      </button>
    </div>
  );
}

export default HexagonTile;
