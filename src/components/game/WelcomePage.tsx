import { useState, useEffect } from "react";
import { HelpCircle, Play, Compass } from "lucide-react";
import { LeaderboardPanel } from "./LeaderboardPanel";
import { MedievalFrame } from "./MedievalFrame";

interface WelcomePageProps {
  onStartNewGame: () => void;
}

const CAROUSEL_INTERVAL_MS = 6000;

function ScrollTextSlide() {
  return (
    <div className="h-full flex items-center justify-center p-6 md:p-8">
      {/* Parchment scroll */}
      <div className="parchment-scroll relative max-w-md w-full p-8 md:p-10">
        {/* Stain spots */}
        <div
          className="parchment-stain"
          style={{ top: "12%", right: "15%", width: 50, height: 50 }}
        />
        <div
          className="parchment-stain"
          style={{ bottom: "20%", left: "8%", width: 65, height: 45 }}
        />
        <div
          className="parchment-stain"
          style={{ top: "40%", left: "20%", width: 35, height: 35 }}
        />

        <h2
          className="text-2xl md:text-3xl font-bold text-stone-900 mb-4 relative z-10"
          style={{ fontFamily: "Georgia, serif" }}
        >
          Kiro Developer Quest
        </h2>
        <p
          className="text-stone-800 text-sm md:text-base leading-relaxed relative z-10"
          style={{ fontFamily: "Georgia, serif" }}
        >
          <span className="font-bold">Lorem Ipsum</span> is simply dummy text of
          the printing and typesetting industry. Lorem Ipsum has been the
          industry&apos;s standard dummy text ever since the 1500s, when an
          unknown printer took a galley of type and scrambled it to make a type
          specimen book. It has survived not only five centuries, but also the
          leap into electronic typesetting, remaining essentially unchanged. It
          was popularised in the 1960s with the release of Letraset sheets
          containing Lorem Ipsum passages, and more recently with desktop
          publishing software like Aldus PageMaker including versions of Lorem
          Ipsum.
        </p>

        {/* Small ghost icon at bottom */}
        <div className="absolute bottom-4 right-4 z-10">
          <span className="text-xl mystic-glow inline-block">👻</span>
        </div>
      </div>
    </div>
  );
}

function LeaderboardSlide() {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <LeaderboardPanel />
      </div>
    </div>
  );
}

export function WelcomePage({ onStartNewGame }: WelcomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [ScrollTextSlide, LeaderboardSlide];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, CAROUSEL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length]);

  const ActiveSlideComponent = slides[activeSlide];

  return (
    <MedievalFrame>
      <div className="flex flex-col h-full min-h-[calc(100vh-80px)]">
        {/* Main layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 md:gap-6">
          {/* Left: Carousel with dark inset panel */}
          <div className="flex-1 basis-1/2">
            <div
              className="h-full relative rounded-lg overflow-hidden"
              style={{
                backgroundColor: "#1a1208",
                boxShadow:
                  "inset 0 0 40px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.4)",
                border: "2px solid #3d2810",
              }}
            >
              <ActiveSlideComponent />

              {/* Carousel dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`w-3 h-3 rounded-full transition-all border ${
                      i === activeSlide
                        ? "bg-amber-400 border-amber-500 scale-110"
                        : "bg-stone-700 border-stone-600 hover:bg-stone-600"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Info Panels + Start Button */}
          <div className="flex-1 basis-1/2 flex flex-col gap-4">
            {/* Game Banner */}
            <div className="golden-panel rounded-lg p-4">
              <h3 className="text-stone-900 text-lg font-bold flex items-center gap-2 mb-2">
                <Compass className="w-5 h-5" />
                Game Banner
              </h3>
              <p className="text-stone-800 text-sm">
                Welcome to Treasure Hunt Quest! Navigate through mystical
                islands by answering programming questions correctly.
              </p>
            </div>

            {/* Information and Help */}
            <div className="golden-panel rounded-lg p-4 flex-1">
              <h3 className="text-stone-900 text-lg font-bold flex items-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5" />
                Information and Help
              </h3>
              <p className="text-stone-800 text-sm mb-4">
                The game will begin when you click on PLAY button. This is a
                timed quest – the quicker you complete it the more points you
                will get. Good luck.
              </p>
              <div className="space-y-3">
                <p className="text-stone-900 font-medium text-sm">
                  Difficulty Levels:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="text-stone-700">
                    <span className="font-medium text-stone-900">Easy:</span>{" "}
                    Relaxed pace, simpler questions, more hints available
                  </li>
                  <li className="text-stone-700">
                    <span className="font-medium text-stone-900">Normal:</span>{" "}
                    Balanced challenge with moderate time limits
                  </li>
                  <li className="text-stone-700">
                    <span className="font-medium text-stone-900">Hard:</span>{" "}
                    Fast pace, complex questions, fewer hints
                  </li>
                </ul>
              </div>
            </div>

            {/* Start New Game Button */}
            <button
              onClick={onStartNewGame}
              className="medieval-btn w-full py-4 rounded-lg text-xl flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6" />
              START NEW GAME
            </button>
          </div>
        </div>
      </div>
    </MedievalFrame>
  );
}

export default WelcomePage;
