import { useState, useEffect } from "react";
import { Compass, HelpCircle, Play, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WelcomeLeaderboard } from "./WelcomeLeaderboard";
import { FontSizeSelector } from "./FontSizeSelector";
import { loadSession } from "./sessionStorage";

interface WelcomePageProps {
  onStartNewGame: () => void;
}

const CAROUSEL_INTERVAL_MS = 6000;

function ScrollTextSlide({ welcomeText }: { welcomeText?: string | null }) {
  const displayText =
    welcomeText ||
    "Welcome, challengers!\n\nShow your expertise by tackling the coding challenges, multiple-choice quizzes, and technical questions about AWS, programming, and Kiro. Move up in the leaderboard and claim your spot at the top.\n\nGood luck!";

  return (
    <div className="relative h-full flex items-center justify-center p-8">
      {/* Parchment / scroll background */}
      <div className="relative bg-amber-100 border-4 border-amber-700/40 rounded-2xl shadow-inner max-w-md w-full p-8 overflow-hidden">
        {/* Decorative stain spots */}
        <div className="absolute top-4 right-6 w-12 h-12 bg-amber-300/40 rounded-full blur-md" />
        <div className="absolute bottom-8 left-4 w-16 h-10 bg-amber-300/30 rounded-full blur-lg" />
        <div className="absolute top-1/3 left-8 w-8 h-8 bg-amber-400/20 rounded-full blur-sm" />

        <h2 className="text-2xl font-bold text-slate-900 mb-4 relative z-10">
          Kiro Coding Challenge
        </h2>
        <p className="text-slate-800 text-sm leading-relaxed relative z-10 whitespace-pre-line">
          {displayText}
        </p>
      </div>
    </div>
  );
}

function LeaderboardSlide() {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <WelcomeLeaderboard />
      </div>
    </div>
  );
}

export function WelcomePage({ onStartNewGame }: WelcomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const session = loadSession();
  const welcomeText = session?.playerSettings?.surveyLink ? null : null;
  const slideCount = 2;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, CAROUSEL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="min-h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/pirate-map-bg.png')" }}
    >
      {/* Dark overlay for readability */}
      <div className="fixed inset-0 bg-black/40 pointer-events-none" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Kiro Coding Challenge
              </h1>
            </div>
          </div>
          <FontSizeSelector />
        </header>

        {/* Main layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6">
          {/* Left: Carousel */}
          <div className="flex-1 basis-1/2">
            <div className="h-full relative bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden">
              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-amber-500/30 rounded-tl-3xl" />
              <div className="absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 border-amber-500/30 rounded-tr-3xl" />
              <div className="absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 border-amber-500/30 rounded-bl-3xl" />
              <div className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-amber-500/30 rounded-br-3xl" />

              {activeSlide === 0 ? (
                <ScrollTextSlide welcomeText={welcomeText} />
              ) : (
                <LeaderboardSlide />
              )}

              {/* Carousel dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {Array.from({ length: slideCount }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`w-3 h-3 rounded-full transition-all ${
                      i === activeSlide
                        ? "bg-amber-400 scale-110"
                        : "bg-slate-600 hover:bg-slate-500"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Info Panels + Start Button */}
          <div className="flex-1 basis-1/2 flex flex-col gap-4">
            {/* Information and Help */}
            <Card className="bg-amber-400 border-amber-500 flex-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                  <HelpCircle className="w-5 h-5" />
                  Information and Help
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-800 text-sm mb-4">
                  The game will begin when you click on PLAY button. This is a
                  timed quest – the quicker you complete it the more points you
                  will get. Good luck.
                </p>
                <div className="space-y-3">
                  <p className="text-slate-900 font-medium text-sm">
                    Difficulty Levels:
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="text-slate-700">
                      <span className="font-medium text-slate-900">Easy:</span>{" "}
                      Relaxed pace, simpler questions, more hints available
                    </li>
                    <li className="text-slate-700">
                      <span className="font-medium text-slate-900">
                        Normal:
                      </span>{" "}
                      Balanced challenge with moderate time limits
                    </li>
                    <li className="text-slate-700">
                      <span className="font-medium text-slate-900">Hard:</span>{" "}
                      Fast pace, complex questions, fewer hints
                    </li>
                  </ul>
                </div>
                <a
                  href="https://s12d.com/download-kiro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/30 hover:from-slate-800 hover:to-slate-700 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Kiro
                  <img src="/kiro.svg" alt="" className="w-5 h-5" />
                </a>
              </CardContent>
            </Card>

            {/* Start New Game Button */}
            <button
              onClick={onStartNewGame}
              className="w-full py-4 rounded-xl font-bold text-xl border-2 bg-amber-400 border-amber-500 text-slate-900 hover:bg-amber-300 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6" />
              START NEW GAME
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WelcomePage;
