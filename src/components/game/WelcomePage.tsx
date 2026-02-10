import { useState, useEffect } from "react";
import { Compass, HelpCircle, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeaderboardPanel } from "./LeaderboardPanel";

interface WelcomePageProps {
  onStartNewGame: () => void;
}

const CAROUSEL_INTERVAL_MS = 6000;

function ScrollTextSlide() {
  return (
    <div className="relative h-full flex items-center justify-center p-8">
      {/* Parchment / scroll background */}
      <div className="relative bg-amber-100 border-4 border-amber-700/40 rounded-2xl shadow-inner max-w-md w-full p-8 overflow-hidden">
        {/* Decorative stain spots */}
        <div className="absolute top-4 right-6 w-12 h-12 bg-amber-300/40 rounded-full blur-md" />
        <div className="absolute bottom-8 left-4 w-16 h-10 bg-amber-300/30 rounded-full blur-lg" />
        <div className="absolute top-1/3 left-8 w-8 h-8 bg-amber-400/20 rounded-full blur-sm" />

        <h2 className="text-2xl font-bold text-slate-900 mb-4 relative z-10">
          Kiro Developer Quest
        </h2>
        <p className="text-slate-800 text-sm leading-relaxed relative z-10">
          <span className="font-bold">Lorem Ipsum</span> is simply dummy text of
          the printing and typesetting industry. Lorem Ipsum has been the
          industry's standard dummy text ever since the 1500s, when an unknown
          printer took a galley of type and scrambled it to make a type specimen
          book. It has survived not only five centuries, but also the leap into
          electronic typesetting, remaining essentially unchanged. It was
          popularised in the 1960s with the release of Letraset sheets
          containing Lorem Ipsum passages, and more recently with desktop
          publishing software like Aldus PageMaker including versions of Lorem
          Ipsum.
        </p>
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
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
        {/* Header */}
        <header className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Compass className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white">
              Treasure Hunt Quest
            </h1>
            <p className="text-slate-400 text-sm">Welcome, adventurer</p>
          </div>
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

              <ActiveSlideComponent />

              {/* Carousel dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((_, i) => (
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
            {/* Game Banner */}
            <Card className="bg-amber-400 border-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                  <Compass className="w-5 h-5" />
                  Game Banner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-800 text-sm">
                  Welcome to Treasure Hunt Quest! Navigate through mystical
                  islands by answering programming questions correctly.
                </p>
              </CardContent>
            </Card>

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
