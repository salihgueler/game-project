import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  GameBoard,
  generateBoard,
  getBoardDimensions,
  useGameLogic,
  type TileState,
  type BoardConfig,
} from "./GameBoard";
import { QuestionPanel } from "./QuestionPanel";
import { EditorPanel } from "./EditorPanel";
import { FailModal } from "./FailModal";
import { SuccessModal } from "./SuccessModal";
import {
  startGame,
  endGame,
  getQuestion,
  submitAnswer,
  convertBackendQuestion,
  listQuestions,
  getConfig,
  generateBadge,
  clearPlayerSession,
  type GameStartQuestion,
} from "./api";
import type {
  Question,
  CodingQuestion,
  GeneralKnowledgeQuestion,
} from "./types";
import type { PlayerSettings } from "./SignUpScreen";
import {
  Trophy,
  HelpCircle,
  User,
  Zap,
  Clock,
  Award,
  Compass,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeaderboardPanel } from "./LeaderboardPanel";
import { EventLeaderboard } from "./EventLeaderboard";
import { POINTS_BY_DIFFICULTY, addScore } from "./leaderboard";
// ENABLE_SKIP_QUESTION is now driven by the backend config (auto_pass_all_questions)
import { loadSession, saveSession, clearSession } from "./sessionStorage";
import { FontSizeSelector } from "./FontSizeSelector";
import { QRCodeSVG } from "qrcode.react";

const defaultBoardConfig: BoardConfig = {
  columns: 7,
  tilesPerColumn: 5,
};

interface GamePageProps {
  playerSettings?: PlayerSettings | null;
  boardConfig?: BoardConfig;
}

function getRestoredSession() {
  const session = loadSession();
  if (session?.gameId && session.tiles?.length > 0) {
    return session;
  }
  return null;
}

export function GamePage({
  playerSettings,
  boardConfig = defaultBoardConfig,
}: GamePageProps) {
  const [restored] = useState(getRestoredSession);

  const [initialTiles] = useState(
    () => restored?.tiles ?? generateBoard(boardConfig),
  );
  const { tiles, currentTileId, gameComplete, selectTile, completeTile } =
    useGameLogic(
      initialTiles,
      boardConfig.columns,
      restored?.gameComplete ?? false,
    );

  const [selectedTile, setSelectedTile] = useState<TileState | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [failData, setFailData] = useState<{
    explanation: string;
    correctAnswer: string;
  } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successPoints, setSuccessPoints] = useState(0);

  // Scoring state
  const [score, setScore] = useState(restored?.score ?? 0);
  const [streak, setStreak] = useState(restored?.streak ?? 0);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

  // Survey link from event
  const surveyLink = playerSettings?.surveyLink ?? restored?.surveyLink ?? null;

  // Badge state
  const [badgePublicUrl, setBadgePublicUrl] = useState<string | null>(null);
  const [badgeLoading, setBadgeLoading] = useState(false);

  // Backend game state
  const [gameId, setGameId] = useState<number | null>(restored?.gameId ?? null);
  const [questionQueue, setQuestionQueue] = useState<GameStartQuestion[]>(
    restored?.questionQueue ?? [],
  );
  const [questionIndex, setQuestionIndex] = useState(
    restored?.questionIndex ?? 0,
  );
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [gameStartError, setGameStartError] = useState<string | null>(null);
  const [gameStartTime] = useState(() => restored?.gameStartTime ?? Date.now());

  // Countdown timer (15 minutes = 900 seconds)
  const GAME_DURATION_MS = 15 * 60 * 1000;
  const [timeExpired, setTimeExpired] = useState(false);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(() => {
    const elapsed = Date.now() - (restored?.gameStartTime ?? Date.now());
    return Math.max(0, Math.ceil((GAME_DURATION_MS - elapsed) / 1000));
  });

  useEffect(() => {
    if (gameComplete || timeExpired) return;
    const interval = setInterval(() => {
      const elapsed = Date.now() - gameStartTime;
      const remaining = Math.max(
        0,
        Math.ceil((GAME_DURATION_MS - elapsed) / 1000),
      );
      setTimeLeftSeconds(remaining);
      if (remaining <= 0) {
        setTimeExpired(true);
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [gameStartTime, gameComplete, timeExpired, GAME_DURATION_MS]);

  const formatTime = (totalSeconds: number): string => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // Skip Question button visibility driven by backend config
  const [enableSkipQuestion, setEnableSkipQuestion] = useState(false);

  useEffect(() => {
    getConfig()
      .then((cfg) => {
        const val = cfg["auto_pass_all_questions"];
        setEnableSkipQuestion(val === "true" || val === "1");
      })
      .catch((err) => console.error("Failed to fetch config:", err));
  }, [selectedTile]);

  // Map of tile ID → question ID for persistent tile-question assignment
  const [tileQuestionMap, setTileQuestionMap] = useState<
    Record<string, number>
  >(restored?.tileQuestionMap ?? {});

  // Map of tile ID → player's submitted answer
  const [tileAnswerMap, setTileAnswerMap] = useState<Record<string, string>>(
    restored?.tileAnswerMap ?? {},
  );

  // Persist game state to sessionStorage whenever key state changes
  useEffect(() => {
    if (gameId) {
      saveSession({
        screen: "game",
        playerSettings: playerSettings ?? null,
        gameId,
        questionQueue,
        questionIndex,
        tiles,
        score,
        streak,
        gameStartTime,
        gameComplete,
        tileQuestionMap,
        tileAnswerMap,
      });
    }
  }, [
    gameId,
    playerSettings,
    questionQueue,
    questionIndex,
    tiles,
    score,
    streak,
    gameStartTime,
    gameComplete,
    tileQuestionMap,
    tileAnswerMap,
  ]);

  // Start the game via API on mount (only if not restored)
  useEffect(() => {
    if (restored?.gameId) return; // Already restored from session
    if (!playerSettings?.eventId || !playerSettings?.playerId) return;

    const initGame = async () => {
      try {
        const result = await startGame(
          playerSettings.eventId,
          playerSettings.playerId,
        );

        // Fetch all questions to build a category map
        const allQuestions = await listQuestions();
        const categoryMap = new Map<string, string>();
        allQuestions.forEach((q) => categoryMap.set(String(q.id), q.category));

        // Use all questions from the game — no language filtering
        const gameQuestions = result.questions;

        // Separate into buckets by category and shuffle each
        const shuffle = <T,>(arr: T[]): T[] => {
          const a = [...arr];
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        };

        const coding = shuffle(
          gameQuestions.filter(
            (q) => categoryMap.get(String(q.question_id)) === "Coding",
          ),
        );
        const mc = shuffle(
          gameQuestions.filter(
            (q) => categoryMap.get(String(q.question_id)) === "MultipleChoice",
          ),
        );
        const gk = shuffle(
          gameQuestions.filter(
            (q) => categoryMap.get(String(q.question_id)) === "General",
          ),
        );

        // Interleave with 40% coding, 40% MC, 20% GK distribution
        const total = gameQuestions.length;
        const targetCoding = Math.round(total * 0.4);
        const targetMC = Math.round(total * 0.4);
        const distributed: GameStartQuestion[] = [];
        let ci = 0,
          mi = 0,
          gi = 0;

        const pattern = [
          ...Array.from<string>({ length: targetCoding }).fill("Coding"),
          ...Array.from<string>({ length: targetMC }).fill("MC"),
          ...Array.from<string>({
            length: total - targetCoding - targetMC,
          }).fill("GK"),
        ];
        const shuffledPattern = shuffle(pattern);

        for (const type of shuffledPattern) {
          if (type === "Coding" && ci < coding.length) {
            distributed.push(coding[ci++]);
          } else if (type === "MC" && mi < mc.length) {
            distributed.push(mc[mi++]);
          } else if (type === "GK" && gi < gk.length) {
            distributed.push(gk[gi++]);
          } else {
            // Fallback: pick from whichever bucket has remaining
            if (ci < coding.length) distributed.push(coding[ci++]);
            else if (mi < mc.length) distributed.push(mc[mi++]);
            else if (gi < gk.length) distributed.push(gk[gi++]);
          }
        }

        setGameId(result.game_id);
        setQuestionQueue(shuffle(distributed));

        const distCoding = distributed.filter(
          (q) => categoryMap.get(String(q.question_id)) === "Coding",
        ).length;
        const distMC = distributed.filter(
          (q) => categoryMap.get(String(q.question_id)) === "MultipleChoice",
        ).length;
        const distGK = distributed.filter(
          (q) => categoryMap.get(String(q.question_id)) === "General",
        ).length;
        const distTotal = distributed.length;
        console.info(
          `[Question Distribution] Total: ${distTotal} | ` +
            `Coding: ${distCoding} (${((distCoding / distTotal) * 100).toFixed(1)}%) | ` +
            `MC: ${distMC} (${((distMC / distTotal) * 100).toFixed(1)}%) | ` +
            `GK: ${distGK} (${((distGK / distTotal) * 100).toFixed(1)}%)`,
        );
      } catch (err) {
        setGameStartError(
          err instanceof Error ? err.message : "Failed to start game",
        );
      }
    };

    initGame();
  }, [playerSettings?.eventId, playerSettings?.playerId, restored?.gameId]);

  // Use player settings or defaults
  const gameData = {
    banner: {
      title: "Kiro Coding Challenge",
      subtitle: "Answer questions, collect points, and climb the leaderboard",
    },
    player: {
      name: playerSettings?.username || "Player",
      avatar: playerSettings?.avatar || "🏴‍☠️",
      score: score,
      streak: streak,
      timeRemaining: formatTime(timeLeftSeconds),
    },
    gameInfo: {
      objective:
        "Complete tiles from START to FINISH by answering questions correctly.",
      tips: [
        "Easy tiles (orange) give 10 points",
        "Medium tiles (pink) give 25 points",
        "Hard tiles (blue) give 50 points",
        "Build streaks for bonus multipliers!",
      ],
    },
  };

  const awardPoints = (difficulty: "easy" | "medium" | "hard"): number => {
    const base = POINTS_BY_DIFFICULTY[difficulty];
    const newStreak = streak + 1;
    const multiplier = newStreak >= 3 ? 2 : 1;
    const points = base * multiplier;
    setScore((prev) => prev + points);
    setStreak(newStreak);
    return points;
  };

  const breakStreak = () => {
    setStreak(0);
  };

  // Responsive scaling: fit the board to its container using the board's real
  // natural size. A ResizeObserver wired through a callback ref recomputes the
  // scale whenever the container mounts or resizes — this covers orientation
  // changes, the board mounting after the "Starting game…" screen, and
  // returning from the editor view. The previous mount-only effect left the
  // scale stuck at 1 on the board, causing it to overflow small screens.
  const [scale, setScale] = useState(1);

  // Board's natural (unscaled) pixel size. maxCol/maxRow are stable during a
  // game, so this only changes if the board layout itself changes.
  const boardDims = useMemo(() => getBoardDimensions(tiles), [tiles]);
  const boardDimsRef = useRef(boardDims);
  boardDimsRef.current = boardDims;

  const boardNodeRef = useRef<HTMLDivElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const computeScale = useCallback(() => {
    const node = boardNodeRef.current;
    if (!node) return;

    // Reserve room for the START/FINISH labels (sides) and the legend plus
    // padding (top/bottom) so the board never overlaps them.
    const HORIZONTAL_INSET = 112;
    const VERTICAL_INSET = 96;
    const MIN_SCALE = 0.2;
    const MAX_SCALE = 1.4;

    const availWidth = node.clientWidth - HORIZONTAL_INSET;
    const availHeight = node.clientHeight - VERTICAL_INSET;
    const { width, height } = boardDimsRef.current;
    if (availWidth <= 0 || availHeight <= 0 || width <= 0 || height <= 0) {
      return;
    }

    const fitScale = Math.min(
      availWidth / width,
      availHeight / height,
      MAX_SCALE,
    );
    setScale(Math.max(MIN_SCALE, fitScale));
  }, []);

  const boardContainerRef = useCallback(
    (node: HTMLDivElement | null) => {
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
      boardNodeRef.current = node;
      if (!node) return;

      computeScale();
      const observer = new ResizeObserver(computeScale);
      observer.observe(node);
      resizeObserverRef.current = observer;
    },
    [computeScale],
  );

  // Recompute if the board's natural size changes (the ResizeObserver only
  // fires on container size changes, not board-dimension changes).
  useEffect(() => {
    computeScale();
  }, [boardDims, computeScale]);

  const completedCount = tiles.filter((t) => t.status === "completed").length;
  const totalTiles = tiles.length;

  // Submit score to leaderboard and end game via API when game completes
  useEffect(() => {
    if ((gameComplete || timeExpired) && score > 0) {
      addScore({
        username: gameData.player.name,
        avatar: gameData.player.avatar,
        score,
        tilesCompleted: completedCount,
        date: new Date().toISOString(),
      });

      const finishGame = async () => {
        // End game via API — must complete before refreshing leaderboard
        // so the backend has marked the game as completed
        if (gameId && playerSettings?.playerId) {
          const timeTaken = Math.floor((Date.now() - gameStartTime) / 1000);
          try {
            await endGame(gameId, playerSettings.playerId, score, timeTaken);
          } catch (err) {
            console.error("Failed to end game:", err);
          }
        }

        // Refresh leaderboard after the backend has recorded the result
        setLeaderboardRefreshKey((k) => k + 1);

        // Generate badge
        setBadgeLoading(true);
        generateBadge(gameData.player.name, score)
          .then((badge) => setBadgePublicUrl(badge.public_url))
          .catch((err) => console.error("Failed to generate badge:", err))
          .finally(() => setBadgeLoading(false));

        // Clear session when game is done
        clearSession();
        clearPlayerSession();
      };

      finishGame();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameComplete, timeExpired]);

  const handleCorrectAnswer = (
    difficulty: "easy" | "medium" | "hard",
    tileId: string,
  ) => {
    const points = awardPoints(difficulty);
    completeTile(tileId);
    setShowQuestion(false);
    setCurrentQuestion(null);
    setSuccessPoints(points);
    setShowSuccessModal(true);
  };

  const handleTileClick = async (tile: TileState) => {
    if (
      tile.status === "locked" ||
      tile.status === "completed" ||
      loadingQuestion
    )
      return;
    selectTile(tile);
    setSelectedTile(tile);

    // Check if this tile already has an assigned question
    let questionId = tileQuestionMap[tile.id];

    if (questionId === undefined) {
      // Assign the next question from the queue to this tile
      const nextQ = questionQueue[questionIndex];
      if (!nextQ) return;
      questionId = nextQ.question_id;
      setTileQuestionMap((prev) => ({ ...prev, [tile.id]: questionId }));
      setQuestionIndex((i) => i + 1);
    }

    setLoadingQuestion(true);
    try {
      const backendQ = await getQuestion(questionId);
      const frontendQ = convertBackendQuestion(backendQ);
      setCurrentQuestion(frontendQ);
      setShowQuestion(true);
    } catch (err) {
      console.error("Failed to fetch question:", err);
      setSelectedTile(null);
    } finally {
      setLoadingQuestion(false);
    }
  };

  const handleSubmitMultipleChoice = async (selectedOptionId: string) => {
    if (
      !currentQuestion ||
      !selectedTile ||
      currentQuestion.type !== "multiple-choice"
    )
      return;

    // Find the selected option text to send to the backend
    const selectedOption = currentQuestion.options.find(
      (opt) => opt.id === selectedOptionId,
    );
    if (!selectedOption) return;

    // Persist the player's answer
    setTileAnswerMap((prev) => ({
      ...prev,
      [selectedTile.id]: selectedOption.text,
    }));

    try {
      const result = await submitAnswer(
        currentQuestion.backendId!,
        selectedOption.text,
        gameId ?? undefined,
        playerSettings?.playerId,
        selectedTile.difficulty,
      );

      if (result.correct) {
        handleCorrectAnswer(selectedTile.difficulty, selectedTile.id);
      } else {
        breakStreak();
        setFailData({
          explanation: result.message || "Incorrect answer.",
          correctAnswer: result.correct_answer ?? selectedOption.text,
        });
        setShowQuestion(false);
        setShowFailModal(true);
      }
    } catch (err) {
      console.error("Failed to submit answer:", err);
      // Fallback to local evaluation
      const isCorrect = selectedOptionId === currentQuestion.correctOptionId;
      if (isCorrect) {
        handleCorrectAnswer(selectedTile.difficulty, selectedTile.id);
      } else {
        breakStreak();
        const correctOption = currentQuestion.options.find(
          (opt) => opt.id === currentQuestion.correctOptionId,
        );
        setFailData({
          explanation: currentQuestion.explanation,
          correctAnswer: correctOption?.text || "",
        });
        setShowQuestion(false);
        setShowFailModal(true);
      }
    }
  };

  const handleSubmitEditorAnswer = async (
    answer: string,
    language?: string,
  ) => {
    if (!currentQuestion || !selectedTile) return;

    setSubmittingAnswer(true);

    // Persist the player's answer
    setTileAnswerMap((prev) => ({ ...prev, [selectedTile.id]: answer }));

    try {
      const result = await submitAnswer(
        currentQuestion.backendId!,
        answer,
        gameId ?? undefined,
        playerSettings?.playerId,
        selectedTile.difficulty,
        language,
      );

      if (result.correct) {
        handleCorrectAnswer(selectedTile.difficulty, selectedTile.id);
      } else {
        breakStreak();
        setFailData({
          explanation: result.message || "Incorrect answer.",
          correctAnswer: result.correct_answer ?? "",
        });
        setShowQuestion(false);
        setShowFailModal(true);
      }
    } catch (err) {
      console.error("Failed to submit answer:", err);
      // Fallback to local evaluation for general knowledge
      let isCorrect = false;
      let correctAnswer = "";

      if (currentQuestion.type === "coding") {
        const codingQ = currentQuestion as CodingQuestion;
        isCorrect =
          answer.includes("return") &&
          answer.trim().length > codingQ.starterCode.trim().length;
        correctAnswer = "A working implementation";
      } else if (currentQuestion.type === "general-knowledge") {
        const gkQ = currentQuestion as GeneralKnowledgeQuestion;
        const normalizedAnswer = answer.toLowerCase().trim();
        isCorrect = gkQ.acceptableAnswers.some((acceptable) =>
          normalizedAnswer.includes(acceptable.toLowerCase()),
        );
        correctAnswer = gkQ.acceptableAnswers[0];
      }

      if (isCorrect) {
        handleCorrectAnswer(selectedTile.difficulty, selectedTile.id);
      } else {
        breakStreak();
        setFailData({
          explanation: currentQuestion.explanation,
          correctAnswer,
        });
        setShowQuestion(false);
        setShowFailModal(true);
      }
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handlePass = () => {
    setShowQuestion(false);
    setSelectedTile(null);
    setCurrentQuestion(null);
  };

  const handleSkipQuestion = async () => {
    if (!selectedTile || !currentQuestion) return;
    // Record a correct answer on the backend so _compute_score includes it
    if (currentQuestion.backendId && gameId && playerSettings?.playerId) {
      try {
        await submitAnswer(
          currentQuestion.backendId,
          "__skip__",
          gameId,
          playerSettings.playerId,
          selectedTile.difficulty,
        );
      } catch (err) {
        console.error("Failed to record skipped answer:", err);
      }
    }
    handleCorrectAnswer(selectedTile.difficulty, selectedTile.id);
  };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
    setFailData(null);
    setSelectedTile(null);
    setCurrentQuestion(null);
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    setSuccessPoints(0);
    setSelectedTile(null);
  };

  const navigate = useNavigate();

  const handleFinishAndRedirect = () => {
    clearSession();
    clearPlayerSession();
    navigate("/");
  };

  // Check if current question needs editor (coding or general knowledge)
  const needsEditor =
    currentQuestion &&
    (currentQuestion.type === "coding" ||
      currentQuestion.type === "general-knowledge");

  if (gameStartError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{gameStartError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-amber-400 text-slate-900 px-6 py-3 rounded-lg font-bold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!gameId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <p className="text-amber-400 text-lg">Starting game...</p>
      </div>
    );
  }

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
            <div className="w-12 h-12 bg-linear-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                {gameData.banner.title}
              </h1>
              <p className="text-slate-400 text-sm hidden sm:block">
                {gameData.banner.subtitle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-4">
            <FontSizeSelector />
            <div className="hidden md:flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
              <Award className="w-4 h-4 text-amber-400" />
              <span className="text-white font-medium">
                {gameData.player.score}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-medium">
                {gameData.player.streak}x
              </span>
            </div>
            <div
              className={`flex items-center gap-2 backdrop-blur-sm px-4 py-2 rounded-full border ${
                timeLeftSeconds <= 120
                  ? "bg-red-600/60 border-red-500 animate-pulse"
                  : timeLeftSeconds <= 300
                    ? "bg-orange-600/50 border-orange-500"
                    : "bg-slate-800/50 border-slate-700"
              }`}
            >
              <Clock
                className={`w-4 h-4 ${timeLeftSeconds <= 120 ? "text-red-300" : timeLeftSeconds <= 300 ? "text-orange-300" : "text-amber-400"}`}
              />
              <span
                className={`font-bold tabular-nums ${timeLeftSeconds <= 120 ? "text-red-100" : "text-white"}`}
              >
                {gameData.player.timeRemaining}
              </span>
            </div>
          </div>
        </header>

        {/* Main game area */}
        {showQuestion && currentQuestion && selectedTile && needsEditor ? (
          /* Editor view for coding/general knowledge questions */
          <div className="flex flex-col gap-2">
            <EditorPanel
              question={
                currentQuestion as CodingQuestion | GeneralKnowledgeQuestion
              }
              tileTitle={selectedTile.title}
              onSubmit={handleSubmitEditorAnswer}
              onPass={handlePass}
              initialAnswer={tileAnswerMap[selectedTile.id]}
              submitting={submittingAnswer}
              preferredLanguage={playerSettings?.language}
            />
            {enableSkipQuestion && (
              <button
                onClick={handleSkipQuestion}
                className="self-end bg-yellow-500 hover:bg-yellow-400 text-slate-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                ⏭ Skip Question (Dev)
              </button>
            )}
          </div>
        ) : (
          /* Normal board view */
          <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
            {/* Game Board Section - 50% */}
            <div className="w-full lg:flex-1 lg:basis-1/2 flex flex-col min-h-[340px] lg:min-h-0">
              <div
                ref={boardContainerRef}
                className="flex-1 relative bg-slate-900/30 backdrop-blur-[2px] rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-amber-500/30 rounded-tl-3xl" />
                <div className="absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 border-amber-500/30 rounded-tr-3xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 border-amber-500/30 rounded-bl-3xl" />
                <div className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-amber-500/30 rounded-br-3xl" />

                <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 m-2">
                  <div className="bg-linear-to-b from-emerald-400 to-green-600 text-white p-2 rounded-xl font-bold text-sm shadow-lg shadow-green-500/30 writing-vertical tracking-wider">
                    START
                  </div>
                </div>

                <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 m-2">
                  <div className="bg-linear-to-b from-rose-400 to-red-600 text-white p-2 rounded-xl font-bold text-sm shadow-lg shadow-red-500/30 writing-vertical tracking-wider">
                    FINISH
                  </div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-8 lg:p-16">
                  <div
                    style={{
                      transform: `scale(${scale})`,
                      transformOrigin: "center center",
                    }}
                    className="transition-transform duration-300"
                  >
                    <GameBoard
                      tiles={tiles}
                      currentTileId={currentTileId}
                      onTileClick={handleTileClick}
                    />
                  </div>
                </div>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 sm:gap-6 bg-slate-800/80 backdrop-blur-sm px-3 sm:px-6 py-2 sm:py-3 rounded-full border border-slate-700 max-w-[95%]">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-linear-to-b from-amber-400 to-orange-500 shadow-md shadow-orange-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Easy
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-linear-to-b from-pink-400 to-fuchsia-600 shadow-md shadow-fuchsia-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Medium
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-linear-to-b from-cyan-400 to-blue-500 shadow-md shadow-blue-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Hard
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Panel - 50% */}
            <div className="w-full lg:flex-1 lg:basis-1/2 flex flex-col gap-4 lg:max-h-[calc(100vh-180px)] lg:overflow-y-auto">
              {showQuestion &&
              currentQuestion &&
              selectedTile &&
              currentQuestion.type === "multiple-choice" ? (
                <>
                  <QuestionPanel
                    question={currentQuestion}
                    tileTitle={selectedTile.title}
                    onSubmit={handleSubmitMultipleChoice}
                    onPass={handlePass}
                  />
                  {enableSkipQuestion && (
                    <button
                      onClick={handleSkipQuestion}
                      className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      ⏭ Skip Question (Dev)
                    </button>
                  )}
                </>
              ) : (
                <>
                  <Card className="bg-amber-400 border-amber-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                        <Compass className="w-5 h-5" />
                        {gameData.banner.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-800 text-sm">
                        {gameData.banner.subtitle}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-amber-400 border-amber-500 flex-1">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                        <HelpCircle className="w-5 h-5" />
                        Information & Help
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-800 text-sm mb-3">
                        {gameData.gameInfo.objective}
                      </p>
                      <div className="space-y-2">
                        <p className="text-slate-900 font-medium text-sm">
                          Tips:
                        </p>
                        <ul className="space-y-1">
                          {gameData.gameInfo.tips.map((tip, index) => (
                            <li
                              key={index}
                              className="text-slate-700 text-xs flex items-start gap-2"
                            >
                              <span className="text-slate-900">•</span>
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-amber-400 border-amber-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Player Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-2xl">
                          {gameData.player.avatar}
                        </div>
                        <div>
                          <p className="text-slate-900 font-bold">
                            {gameData.player.name}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-amber-500/50 rounded-lg p-2 text-center">
                          <Award className="w-4 h-4 mx-auto text-slate-900 mb-1" />
                          <p className="text-slate-900 font-bold text-sm">
                            {gameData.player.score}
                          </p>
                          <p className="text-slate-700 text-xs">Score</p>
                        </div>
                        <div className="bg-amber-500/50 rounded-lg p-2 text-center">
                          <Zap className="w-4 h-4 mx-auto text-slate-900 mb-1" />
                          <p className="text-slate-900 font-bold text-sm">
                            {gameData.player.streak}x
                          </p>
                          <p className="text-slate-700 text-xs">Streak</p>
                        </div>
                        <div className="col-span-2 bg-amber-500/50 rounded-lg p-2 text-center">
                          <Clock className="w-4 h-4 mx-auto text-slate-900 mb-1" />
                          <p className="text-slate-900 font-bold text-sm">
                            {gameData.player.timeRemaining}
                          </p>
                          <p className="text-slate-700 text-xs">
                            Time Remaining
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {playerSettings?.eventId ? (
                    <EventLeaderboard
                      eventId={playerSettings.eventId}
                      key={leaderboardRefreshKey}
                    />
                  ) : (
                    <LeaderboardPanel
                      currentUsername={gameData.player.name}
                      refreshKey={leaderboardRefreshKey}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {showFailModal && failData && (
        <FailModal
          explanation={failData.explanation}
          correctAnswer={failData.correctAnswer}
          onClose={handleCloseFailModal}
        />
      )}

      {showSuccessModal && (
        <SuccessModal
          points={successPoints}
          streak={streak}
          onClose={handleCloseSuccessModal}
        />
      )}

      {(gameComplete || timeExpired) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-linear-to-br from-amber-400 via-orange-500 to-rose-500 rounded-3xl p-1 shadow-2xl shadow-amber-500/30">
            <div className="bg-linear-to-br from-amber-400 to-orange-500 rounded-[22px] p-8 max-w-lg w-full text-center">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Trophy className="w-14 h-14 text-white drop-shadow-lg" />
              </div>
              <h2 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">
                {timeExpired && !gameComplete ? "Time's Up!" : "Victory!"}
              </h2>
              <p className="text-white/90 text-lg mb-6">
                {timeExpired && !gameComplete
                  ? "The quest has ended. Here's how you did!"
                  : "You've conquered the quest and claimed the treasure!"}
              </p>
              <div className="bg-white/20 rounded-xl p-4 mb-6">
                <p className="text-white/80 text-sm">Final Score</p>
                <p className="text-white text-3xl font-bold">{score}</p>
                <p className="text-white/70 text-sm mt-1">
                  {completedCount} / {totalTiles} tiles completed
                </p>
              </div>
              <div className="flex gap-4 justify-center mb-6">
                {surveyLink && (
                  <div className="bg-white/20 rounded-xl p-4 flex flex-col items-center gap-2">
                    <div className="w-28 h-28 bg-white rounded-lg flex items-center justify-center p-1">
                      <QRCodeSVG value={surveyLink} size={104} />
                    </div>
                    <p className="text-white/90 text-sm font-medium">
                      Take the Survey
                    </p>
                    <a
                      href={surveyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-white/80 underline hover:text-white transition-colors"
                    >
                      Open in Browser
                    </a>
                  </div>
                )}
                <div className="bg-white/20 rounded-xl p-4 flex flex-col items-center gap-2">
                  <div className="w-28 h-28 bg-white rounded-lg flex items-center justify-center p-1">
                    {badgeLoading ? (
                      <span className="text-slate-400 text-xs animate-pulse">
                        Generating…
                      </span>
                    ) : badgePublicUrl ? (
                      <QRCodeSVG value={badgePublicUrl} size={104} />
                    ) : (
                      <span className="text-slate-400 text-xs text-center px-2">
                        Badge unavailable
                      </span>
                    )}
                  </div>
                  <p className="text-white/90 text-sm font-medium">
                    Your Badge
                  </p>
                  {badgePublicUrl && (
                    <a
                      href={badgePublicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-white/80 underline hover:text-white transition-colors"
                    >
                      Open in Browser
                    </a>
                  )}
                </div>
              </div>
              <button
                onClick={handleFinishAndRedirect}
                className="bg-white text-orange-600 hover:bg-orange-50 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:scale-105"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePage;
