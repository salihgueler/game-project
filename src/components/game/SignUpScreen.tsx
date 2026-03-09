import { useState } from "react";
import { Play, X, HelpCircle, Compass } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { joinEvent, createPlayer } from "./api";
import { mapDifficultyToBackend } from "./types";
import { FontSizeSelector } from "./FontSizeSelector";

export interface PlayerSettings {
  username: string;
  language: "javascript" | "typescript" | "python";
  difficulty: "easy" | "medium" | "hard";
  avatar: string;
  playerId: number;
  eventId: number;
}

interface SignUpScreenProps {
  onPlay: (settings: PlayerSettings) => void;
  onCancel: () => void;
}

const AVATARS = ["👻", "👾", "♟️", "😀", "🦄", "🐱", "🏴‍☠️", "🤖", "🦊", "🐸"];

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
] as const;

const DIFFICULTIES = [
  {
    value: "easy",
    label: "Easy",
    description: "Relaxed pace, simpler questions",
  },
  {
    value: "medium",
    label: "Normal",
    description: "Balanced challenge (default)",
  },
  { value: "hard", label: "Hard", description: "Fast pace, complex questions" },
] as const;

// Simple profanity filter
const BLOCKED_WORDS = ["badword1", "badword2"]; // Add actual words as needed

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}

export function SignUpScreen({ onPlay, onCancel }: SignUpScreenProps) {
  const [username, setUsername] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [language, setLanguage] =
    useState<PlayerSettings["language"]>("javascript");
  const [difficulty, setDifficulty] =
    useState<PlayerSettings["difficulty"]>("medium");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (containsProfanity(value)) {
      setError("Please choose an appropriate username");
    } else if (value.length > 20) {
      setError("Username must be 20 characters or less");
    } else {
      setError("");
    }
  };

  const handlePlay = async () => {
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    if (!accessCode.trim()) {
      setError("Please enter an event access code");
      return;
    }
    if (containsProfanity(username)) {
      setError("Please choose an appropriate username");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Join the event first
      const eventData = await joinEvent(accessCode.trim());

      // Create the player profile
      const player = await createPlayer({
        name: username.trim(),
        avatar,
        preferred_coding_language: language,
        difficulty: mapDifficultyToBackend(difficulty),
      });

      onPlay({
        username: username.trim(),
        language,
        difficulty,
        avatar,
        playerId: player.id,
        eventId: eventData.event_id,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const isValid =
    username.trim().length > 0 &&
    accessCode.trim().length > 0 &&
    !error &&
    !loading;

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
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Treasure Hunt Quest
              </h1>
              <p className="text-slate-400 text-sm">
                Create your player profile
              </p>
            </div>
          </div>
          <FontSizeSelector />
        </header>

        {/* Main layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6">
          {/* Left: Sign Up Form */}
          <div className="flex-1 basis-1/2">
            <Card className="bg-amber-400 border-amber-500 h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-900 text-xl md:text-2xl">
                  NEW GAME
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Username */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Enter your name:
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="Your username"
                    maxLength={20}
                    className="w-full px-4 py-3 rounded-lg border-2 border-amber-500 bg-amber-200 text-slate-900 text-lg placeholder:text-slate-500 focus:outline-none focus:border-slate-900"
                  />
                </div>

                {/* Access Code */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Event access code:
                  </label>
                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="Enter 8-character code"
                    maxLength={8}
                    className="w-full px-4 py-3 rounded-lg border-2 border-amber-500 bg-amber-200 text-slate-900 text-lg placeholder:text-slate-500 focus:outline-none focus:border-slate-900 font-mono tracking-wider"
                  />
                </div>

                {error && <p className="text-red-700 text-sm mt-1">{error}</p>}

                {/* Programming Language */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Preferred programming language:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.value}
                        onClick={() => setLanguage(lang.value)}
                        className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                          language === lang.value
                            ? "bg-slate-900 border-slate-700 text-white"
                            : "bg-amber-200 border-amber-500 text-slate-800 hover:bg-amber-100"
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Difficulty:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIFFICULTIES.map((diff) => (
                      <button
                        key={diff.value}
                        onClick={() => setDifficulty(diff.value)}
                        className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                          difficulty === diff.value
                            ? "bg-slate-900 border-slate-700 text-white"
                            : "bg-amber-200 border-amber-500 text-slate-800 hover:bg-amber-100"
                        }`}
                      >
                        {diff.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar Selection */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Choose your avatar:
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {AVATARS.map((av) => (
                      <button
                        key={av}
                        onClick={() => setAvatar(av)}
                        className={`w-12 h-12 text-2xl rounded-lg border-2 flex items-center justify-center transition-all ${
                          avatar === av
                            ? "bg-slate-900 border-slate-700 scale-110"
                            : "bg-amber-200 border-amber-500 hover:bg-amber-100"
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Info text */}
                <p className="text-slate-700 text-sm">
                  The game will begin when you click on PLAY button. This is a
                  timed quest – the quicker you complete it the more points you
                  will get. Good luck.
                </p>

                {/* Cancel button */}
                <button
                  onClick={onCancel}
                  className="flex items-center gap-2 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Sorry I don't want to play
                </button>
              </CardContent>
            </Card>
          </div>

          {/* Right: Info Panels */}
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

            {/* Play Button */}
            <button
              onClick={handlePlay}
              disabled={!isValid}
              className={`w-full py-4 rounded-xl font-bold text-xl border-2 transition-all flex items-center justify-center gap-2 ${
                isValid
                  ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
                  : "bg-amber-300 border-amber-500 text-slate-500 cursor-not-allowed"
              }`}
            >
              <Play className="w-6 h-6" />
              {loading ? "Joining..." : "PLAY"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUpScreen;
