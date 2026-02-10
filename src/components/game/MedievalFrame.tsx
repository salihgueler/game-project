import type { ReactNode } from "react";

interface MedievalFrameProps {
  children: ReactNode;
  className?: string;
}

/** Reusable outer frame with rope border, cobwebs, corner bolts, and ghost decorations */
export function MedievalFrame({
  children,
  className = "",
}: MedievalFrameProps) {
  return (
    <div
      className={`min-h-screen w-full medieval-bg overflow-hidden ${className}`}
    >
      {/* Cobweb decorations */}
      <div className="cobweb cobweb--tl" />
      <div className="cobweb cobweb--tr" />
      <div className="cobweb cobweb--bl" />
      <div className="cobweb cobweb--br" />

      {/* Floating ghost decorations */}
      <div className="fixed pointer-events-none z-0">
        <span
          className="absolute top-[15%] right-[8%] text-3xl ghost-float opacity-40"
          style={{ animationDelay: "0s" }}
        >
          👻
        </span>
        <span
          className="absolute top-[60%] left-[5%] text-2xl ghost-float opacity-30"
          style={{ animationDelay: "1.5s" }}
        >
          👻
        </span>
        <span
          className="absolute bottom-[20%] right-[15%] text-2xl ghost-float opacity-25"
          style={{ animationDelay: "3s" }}
        >
          👻
        </span>
      </div>

      {/* Mystic glow spots */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[10%] w-48 h-48 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-[15%] right-[10%] w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/3 rounded-full blur-3xl" />
      </div>

      {/* Main framed content */}
      <div className="relative z-10 min-h-screen p-3 md:p-4 lg:p-5">
        <div className="medieval-frame min-h-[calc(100vh-24px)] md:min-h-[calc(100vh-32px)] lg:min-h-[calc(100vh-40px)] p-4 md:p-6">
          {/* Corner bolts */}
          <div className="medieval-corner medieval-corner--tl" />
          <div className="medieval-corner medieval-corner--tr" />
          <div className="medieval-corner medieval-corner--bl" />
          <div className="medieval-corner medieval-corner--br" />

          {children}
        </div>
      </div>
    </div>
  );
}
