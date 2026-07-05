import { useState, useEffect, useRef } from "react";
import {
  Play,
  X,
  HelpCircle,
  Compass,
  Download,
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { joinEvent, createPlayer, validateBuilderAlias } from "./api";
import { mapDifficultyToBackend } from "./types";
import { FontSizeSelector } from "./FontSizeSelector";

export interface PlayerSettings {
  username: string;
  language: "java" | "typescript" | "python";
  difficulty: "easy" | "medium" | "hard";
  avatar: string;
  playerId: number;
  eventId: number;
  surveyLink: string | null;
}

interface SignUpScreenProps {
  onPlay: (settings: PlayerSettings) => void;
  onCancel: () => void;
}

const AVATARS = ["👻", "👾", "♟️", "😀", "🦄", "🐱", "🏴‍☠️", "🤖", "🦊", "🐸"];

// Simple profanity filter
const BLOCKED_WORDS = ["badword1", "badword2"]; // Add actual words as needed

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}

export function SignUpScreen({ onPlay, onCancel }: SignUpScreenProps) {
  const [username, setUsername] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [aliasStatus, setAliasStatus] = useState<
    "idle" | "checking" | "valid" | "invalid"
  >("idle");
  const [builderAliasEnabled, setBuilderAliasEnabled] = useState<
    boolean | null
  >(null);
  const aliasCheckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced builder alias validation
  useEffect(() => {
    return () => {
      if (aliasCheckTimer.current) clearTimeout(aliasCheckTimer.current);
    };
  }, []);

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (containsProfanity(value)) {
      setError("Please choose an appropriate username");
      setAliasStatus("idle");
    } else if (value.length > 20) {
      setError("Username must be 20 characters or less");
      setAliasStatus("idle");
    } else {
      setError("");
    }

    // Debounce the alias check
    if (aliasCheckTimer.current) clearTimeout(aliasCheckTimer.current);

    const trimmed = value.trim();
    if (
      !trimmed ||
      trimmed.length < 2 ||
      containsProfanity(value) ||
      value.length > 20
    ) {
      setAliasStatus("idle");
      return;
    }

    setAliasStatus("checking");
    aliasCheckTimer.current = setTimeout(async () => {
      const result = await validateBuilderAlias(trimmed);
      setBuilderAliasEnabled(result.enabled);
      if (!result.enabled) {
        setAliasStatus("idle");
      } else {
        setAliasStatus(result.valid ? "valid" : "invalid");
      }
    }, 600);
  };

  const handleAccessCodeChange = (value: string) => {
    setAccessCode(value);
    // Clear a prior error (e.g. "Invalid access code") so that correcting the
    // code re-enables the PLAY button. Without this, `error` stays set and
    // `isValid` remains false, leaving the user stuck after a wrong code.
    if (error) setError("");
  };

  const handlePlay = async () => {
    if (!username.trim()) {
      setError(
        builderAliasEnabled === true
          ? "Please enter your builder.aws.com alias"
          : "Please enter your player name",
      );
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
    if (builderAliasEnabled && aliasStatus === "invalid") {
      setError(
        "This alias was not found on builder.aws.com. Please use your builder profile alias.",
      );
      return;
    }

    setLoading(true);
    setError("");

    // Final alias check if enabled and not already validated
    if (builderAliasEnabled !== false && aliasStatus !== "valid") {
      const result = await validateBuilderAlias(username.trim());
      setBuilderAliasEnabled(result.enabled);
      if (result.enabled && !result.valid) {
        setError(
          "This alias was not found on builder.aws.com. Please use your builder profile alias.",
        );
        setAliasStatus("invalid");
        setLoading(false);
        return;
      }
      if (result.enabled) setAliasStatus("valid");
    }

    try {
      // Join the event first
      const eventData = await joinEvent(accessCode.trim());

      // Create the player profile
      const player = await createPlayer({
        name: username.trim(),
        avatar,
        preferred_coding_language: "python",
        difficulty: mapDifficultyToBackend("medium"),
      });

      onPlay({
        username: username.trim(),
        language: "python",
        difficulty: "medium",
        avatar,
        playerId: player.id,
        eventId: eventData.event_id,
        surveyLink: eventData.survey_link ?? null,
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
      className="min-h-screen w-full overflow-x-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/pirate-map-bg.png')" }}
    >
      {/* Dark overlay for readability */}
      <div className="fixed inset-0 bg-black/40 pointer-events-none" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Kiro Coding Challenge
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
          <div className="w-full lg:flex-1 lg:basis-1/2">
            <Card className="bg-amber-400 border-amber-500 lg:h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-900 text-xl md:text-2xl">
                  NEW GAME
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Username (Builder Alias) */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    {builderAliasEnabled === true
                      ? "Enter your builder.aws.com alias:"
                      : "Select your player name:"}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      placeholder={
                        builderAliasEnabled === true
                          ? "e.g. my-builder-center-alias"
                          : "Your player name"
                      }
                      maxLength={20}
                      className="w-full px-4 py-3 rounded-lg border-2 border-amber-500 bg-amber-200 text-slate-900 text-lg placeholder:text-slate-500 focus:outline-none focus:border-slate-900 pr-10"
                    />
                    {builderAliasEnabled === true && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {aliasStatus === "checking" && (
                          <Loader2 className="w-5 h-5 text-slate-500 animate-spin" />
                        )}
                        {aliasStatus === "valid" && (
                          <CheckCircle className="w-5 h-5 text-green-700" />
                        )}
                        {aliasStatus === "invalid" && (
                          <XCircle className="w-5 h-5 text-red-700" />
                        )}
                      </div>
                    )}
                  </div>
                  {builderAliasEnabled === true &&
                    aliasStatus === "invalid" &&
                    !error && (
                      <p className="text-red-700 text-sm mt-1">
                        Alias not found on builder.aws.com
                      </p>
                    )}
                  {builderAliasEnabled === true && aliasStatus === "valid" && (
                    <p className="text-green-800 text-sm mt-1">
                      ✓ Builder profile verified
                    </p>
                  )}
                  {builderAliasEnabled === true && (
                    <a
                      href="https://s12d.com/create-builder-id"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 underline underline-offset-2 hover:text-slate-950 transition-colors"
                    >
                      Don&apos;t have a Builder ID? Create one
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* Access Code */}
                <div>
                  <label className="block text-slate-900 font-medium mb-2">
                    Event access code:
                  </label>
                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => handleAccessCodeChange(e.target.value)}
                    placeholder="Enter 8-character code"
                    maxLength={8}
                    className="w-full px-4 py-3 rounded-lg border-2 border-amber-500 bg-amber-200 text-slate-900 text-lg placeholder:text-slate-500 focus:outline-none focus:border-slate-900 font-mono tracking-wider"
                  />
                </div>

                {error && <p className="text-red-700 text-sm mt-1">{error}</p>}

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
          <div className="w-full lg:flex-1 lg:basis-1/2 flex flex-col gap-4">
            {/* Game Banner */}
            <Card className="bg-amber-400 border-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                  <Compass className="w-5 h-5" />
                  About the Challenge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-800 text-sm">
                  Welcome to Kiro Coding Challenge! Answer different free text,
                  multiple choice and coding questions to collect points and
                  join the leaderboard!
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
                <p className="text-slate-800 text-sm">
                  The game will begin when you click on PLAY button. This is a
                  timed quest – the quicker you complete it the more points you
                  will get. Good luck.
                </p>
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
