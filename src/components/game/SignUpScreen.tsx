import { useState } from "react";
import { Play, X, HelpCircle, Compass } from "lucide-react";
import { MedievalFrame } from "./MedievalFrame";

export interface PlayerSettings {
  username: string;
  language: "javascript" | "typescript" | "python";
  difficulty: "easy" | "medium" | "hard";
  avatar: string;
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

const BLOCKED_WORDS = ["badword1", "badword2"];

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}

export function SignUpScreen({ onPlay, onCancel }: SignUpScreenProps) {
  const [username, setUsername] = useState("");
  const [language, setLanguage] =
    useState<PlayerSettings["language"]>("javascript");
  const [difficulty, setDifficulty] =
    useState<PlayerSettings["difficulty"]>("medium");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState("");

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

  const handlePlay = () => {
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    if (containsProfanity(username)) {
      setError("Please choose an appropriate username");
      return;
    }
    onPlay({ username: username.trim(), language, difficulty, avatar });
  };

  const isValid = username.trim().length > 0 && !error;

  return (
    <MedievalFrame>
      <div className="flex flex-col h-full min-h-[calc(100vh-80px)]">
        {/* Main layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 md:gap-6">
          {/* Left: Sign Up Form */}
          <div className="flex-1 basis-1/2">
            <div className="golden-panel rounded-lg p-5 h-full">
              <h2 className="text-stone-900 text-xl md:text-2xl font-bold mb-5">
                NEW GAME
              </h2>

              <div className="space-y-5">
                {/* Username */}
                <div>
                  <label className="block text-stone-900 font-medium mb-2 text-sm">
                    Enter your name:
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="Your username"
                    maxLength={20}
                    className="w-full px-4 py-3 rounded-md text-stone-900 text-base placeholder:text-stone-500 focus:outline-none"
                    style={{
                      backgroundColor: "rgba(26,18,8,0.08)",
                      border: "2px solid rgba(26,18,8,0.2)",
                    }}
                  />
                  {error && (
                    <p className="text-red-700 text-sm mt-1">{error}</p>
                  )}
                </div>

                {/* Programming Language */}
                <div>
                  <label className="block text-stone-900 font-medium mb-2 text-sm">
                    Preferred programming language:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.value}
                        onClick={() => setLanguage(lang.value)}
                        className={`px-4 py-2 rounded-md font-medium transition-all text-sm border-2 ${
                          language === lang.value
                            ? "text-amber-100"
                            : "text-stone-800 hover:opacity-80"
                        }`}
                        style={
                          language === lang.value
                            ? {
                                backgroundColor: "#1a1208",
                                borderColor: "#5c3d1e",
                              }
                            : {
                                backgroundColor: "rgba(26,18,8,0.08)",
                                borderColor: "rgba(26,18,8,0.2)",
                              }
                        }
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-stone-900 font-medium mb-2 text-sm">
                    Difficulty:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIFFICULTIES.map((diff) => (
                      <button
                        key={diff.value}
                        onClick={() => setDifficulty(diff.value)}
                        className={`px-4 py-2 rounded-md font-medium transition-all text-sm border-2 ${
                          difficulty === diff.value
                            ? "text-amber-100"
                            : "text-stone-800 hover:opacity-80"
                        }`}
                        style={
                          difficulty === diff.value
                            ? {
                                backgroundColor: "#1a1208",
                                borderColor: "#5c3d1e",
                              }
                            : {
                                backgroundColor: "rgba(26,18,8,0.08)",
                                borderColor: "rgba(26,18,8,0.2)",
                              }
                        }
                      >
                        {diff.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar Selection */}
                <div>
                  <label className="block text-stone-900 font-medium mb-2 text-sm">
                    Choose your avatar:
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {AVATARS.map((av) => (
                      <button
                        key={av}
                        onClick={() => setAvatar(av)}
                        className={`w-11 h-11 text-xl rounded-md border-2 flex items-center justify-center transition-all ${
                          avatar === av ? "scale-110" : "hover:opacity-80"
                        }`}
                        style={
                          avatar === av
                            ? {
                                backgroundColor: "#1a1208",
                                borderColor: "#5c3d1e",
                              }
                            : {
                                backgroundColor: "rgba(26,18,8,0.08)",
                                borderColor: "rgba(26,18,8,0.2)",
                              }
                        }
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-stone-700 text-sm">
                  The game will begin when you click on PLAY button. This is a
                  timed quest – the quicker you complete it the more points you
                  will get. Good luck.
                </p>

                <button
                  onClick={onCancel}
                  className="flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors text-sm"
                >
                  <X className="w-4 h-4" />
                  Sorry I don&apos;t want to play
                </button>
              </div>
            </div>
          </div>

          {/* Right: Info Panels */}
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

            {/* Play Button */}
            <button
              onClick={handlePlay}
              disabled={!isValid}
              className={`w-full py-4 rounded-lg font-bold text-xl flex items-center justify-center gap-2 border-2 transition-all ${
                isValid
                  ? "medieval-btn medieval-btn--dark"
                  : "opacity-50 cursor-not-allowed"
              }`}
              style={
                !isValid
                  ? {
                      backgroundColor: "rgba(26,18,8,0.3)",
                      borderColor: "rgba(26,18,8,0.2)",
                      color: "#8b7355",
                    }
                  : undefined
              }
            >
              <Play className="w-6 h-6" />
              PLAY
            </button>
          </div>
        </div>
      </div>
    </MedievalFrame>
  );
}

export default SignUpScreen;
