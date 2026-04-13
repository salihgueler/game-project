import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { EventLeaderboard } from "./EventLeaderboard";
import { FontSizeSelector } from "./FontSizeSelector";
import type { EventLeaderboardResponse } from "./api";

export function EventLeaderboardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const id = Number(eventId);
  const [accessCode, setAccessCode] = useState<string | null>(null);

  const handleEventLoaded = (event: EventLeaderboardResponse["event"]) => {
    setAccessCode(event.access_code);
  };

  if (!id || isNaN(id)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <p className="text-red-400">Invalid event ID</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/pirate-map-bg.png')" }}
    >
      <div className="fixed inset-0 bg-black/40 pointer-events-none" />

      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Event Leaderboard
              </h1>
              <p className="text-slate-400 text-sm">
                Top players for this event
              </p>
            </div>
          </div>
          <FontSizeSelector />
        </header>

        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-300 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto">
          <div className="lg:w-1/2 flex items-start">
            <div className="bg-amber-400 border border-amber-500 rounded-xl px-6 py-4 text-center shadow-lg w-full">
              <p className="text-lg md:text-xl font-bold text-slate-900 mb-2">
                Join the challenge at{" "}
                <a
                  href="https://s12d.com/kiro-coding-challenge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-blue-800 hover:text-blue-900"
                >
                  https://s12d.com/kiro-coding-challenge
                </a>{" "}
                with event code{" "}
                <span className="font-mono bg-slate-900/15 px-2 py-0.5 rounded">
                  {accessCode ?? "…"}
                </span>
              </p>
              <p className="text-lg md:text-xl font-bold text-slate-900 mb-2">
                Coding Challenge for today ends at the end of the conference
                today.
              </p>
              <p className="text-lg md:text-xl font-bold text-slate-900 mb-2">
                Tomorrow there will be a new challenge!
              </p>
              <p className="text-lg md:text-xl font-bold text-slate-900">
                You need to have your laptop to do the challenge
              </p>
            </div>
          </div>
          <div className="lg:w-1/2">
            <EventLeaderboard eventId={id} onEventLoaded={handleEventLoaded} />
          </div>
        </div>
      </div>
    </div>
  );
}
