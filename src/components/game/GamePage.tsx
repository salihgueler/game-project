import { useState, useRef, useEffect } from "react";
import {
  GameBoard,
  generateBoard,
  useGameLogic,
  type TileState,
  type BoardConfig,
} from "./GameBoard";
import { QuestionPanel } from "./QuestionPanel";
import { EditorPanel } from "./EditorPanel";
import { FailModal } from "./FailModal";
import { getRandomQuestion } from "./mockQuestions";
import type {
  Question,
  CodingQuestion,
  GeneralKnowledgeQuestion,
} from "./types";
import type { PlayerSettings } from "./SignUpScreen";
import {
  Trophy,
  RotateCcw,
  HelpCircle,
  User,
  Zap,
  Clock,
  Award,
  Compass,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeaderboardPanel } from "./LeaderboardPanel";
import { POINTS_BY_DIFFICULTY, addScore } from "./leaderboard";
import { ENABLE_SKIP_QUESTION } from "./featureFlags";

const defaultBoardConfig: BoardConfig = {
  columns: 7,
  tilesPerColumn: 5,
};

interface GamePageProps {
  playerSettings?: PlayerSettings | null;
  boardConfig?: BoardConfig;
}

export function GamePage({
  playerSettings,
  boardConfig = defaultBoardConfig,
}: GamePageProps) {
  const [initialTiles] = useState(() => generateBoard(boardConfig));
  const {
    tiles,
    currentTileId,
    gameComplete,
    selectTile,
    completeTile,
    resetGame,
  } = useGameLogic(initialTiles, boardConfig.columns);

  const [selectedTile, setSelectedTile] = useState<TileState | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [failData, setFailData] = useState<{
    explanation: string;
    correctAnswer: string;
  } | null>(null);

  // Scoring state
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

  // Use player settings or defaults
  const gameData = {
    banner: {
      title: "Treasure Hunt Quest",
      subtitle: "Navigate the mystical islands to find the hidden treasure",
      currentRound: 3,
      totalRounds: 10,
    },
    player: {
      name: playerSettings?.username || "Player",
      avatar: playerSettings?.avatar || "🏴‍☠️",
      level: 1,
      score: score,
      streak: streak,
      timeRemaining: "15:00",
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

  const awardPoints = (difficulty: "easy" | "medium" | "hard") => {
    const base = POINTS_BY_DIFFICULTY[difficulty];
    const newStreak = streak + 1;
    const multiplier = newStreak >= 3 ? 2 : 1;
    const points = base * multiplier;
    setScore((prev) => prev + points);
    setStreak(newStreak);
  };

  const breakStreak = () => {
    setStreak(0);
  };

  // Responsive scaling
  const boardContainerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (!boardContainerRef.current) return;
      const container = boardContainerRef.current;
      const containerWidth = container.clientWidth - 120;
      const containerHeight = container.clientHeight - 100;
      const baseBoardWidth = 500;
      const baseBoardHeight = 400;
      const scaleX = containerWidth / baseBoardWidth;
      const scaleY = containerHeight / baseBoardHeight;
      const newScale = Math.min(scaleX, scaleY, 1.5);
      setScale(Math.max(0.5, newScale));
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const completedCount = tiles.filter((t) => t.status === "completed").length;
  const totalTiles = tiles.length;
  const progressPercent = Math.round((completedCount / totalTiles) * 100);

  // Submit score to leaderboard when game completes
  useEffect(() => {
    if (gameComplete && score > 0) {
      addScore({
        username: gameData.player.name,
        avatar: gameData.player.avatar,
        score,
        tilesCompleted: completedCount,
        date: new Date().toISOString(),
      });
      setLeaderboardRefreshKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameComplete]);

  const handleTileClick = (tile: TileState) => {
    if (tile.status === "locked") return;
    selectTile(tile);
    setSelectedTile(tile);
    const question = getRandomQuestion(tile.difficulty);
    setCurrentQuestion(question);
    setShowQuestion(true);
  };

  const handleSubmitMultipleChoice = (selectedOptionId: string) => {
    if (
      !currentQuestion ||
      !selectedTile ||
      currentQuestion.type !== "multiple-choice"
    )
      return;
    const isCorrect = selectedOptionId === currentQuestion.correctOptionId;

    if (isCorrect) {
      awardPoints(selectedTile.difficulty);
      completeTile(selectedTile.id);
      setShowQuestion(false);
      setSelectedTile(null);
      setCurrentQuestion(null);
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
  };

  const handleSubmitEditorAnswer = (answer: string) => {
    if (!currentQuestion || !selectedTile) return;

    let isCorrect = false;
    let correctAnswer = "";

    if (currentQuestion.type === "coding") {
      // For coding questions, we do a simple check (in real app, would run tests)
      const codingQ = currentQuestion as CodingQuestion;
      // Simple validation: check if the code contains a return statement or expected pattern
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
      awardPoints(selectedTile.difficulty);
      completeTile(selectedTile.id);
      setShowQuestion(false);
      setSelectedTile(null);
      setCurrentQuestion(null);
    } else {
      breakStreak();
      setFailData({
        explanation: currentQuestion.explanation,
        correctAnswer: correctAnswer,
      });
      setShowQuestion(false);
      setShowFailModal(true);
    }
  };

  const handlePass = () => {
    setShowQuestion(false);
    setSelectedTile(null);
    setCurrentQuestion(null);
  };

  const handleSkipQuestion = () => {
    if (!selectedTile) return;
    awardPoints(selectedTile.difficulty);
    completeTile(selectedTile.id);
    setShowQuestion(false);
    setSelectedTile(null);
    setCurrentQuestion(null);
  };

  const handleCloseFailModal = () => {
    setShowFailModal(false);
    setFailData(null);
    setSelectedTile(null);
    setCurrentQuestion(null);
  };

  const handleResetGame = () => {
    resetGame(boardConfig);
    setScore(0);
    setStreak(0);
  };

  // Check if current question needs editor (coding or general knowledge)
  const needsEditor =
    currentQuestion &&
    (currentQuestion.type === "coding" ||
      currentQuestion.type === "general-knowledge");

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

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
                {gameData.banner.title}
              </h1>
              <p className="text-slate-400 text-sm hidden sm:block">
                {gameData.banner.subtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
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
            />
            {ENABLE_SKIP_QUESTION && (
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
            <div className="flex-1 basis-1/2 flex flex-col min-h-0">
              <div
                ref={boardContainerRef}
                className="flex-1 relative bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-700/50 shadow-2xl overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-amber-500/30 rounded-tl-3xl" />
                <div className="absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 border-amber-500/30 rounded-tr-3xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 border-amber-500/30 rounded-bl-3xl" />
                <div className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-amber-500/30 rounded-br-3xl" />

                <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20">
                  <div className="bg-gradient-to-b from-emerald-400 to-green-600 text-white px-3 py-8 rounded-xl font-bold text-sm shadow-lg shadow-green-500/30 writing-vertical tracking-wider">
                    START
                  </div>
                </div>

                <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20">
                  <div className="bg-gradient-to-b from-rose-400 to-red-600 text-white px-3 py-8 rounded-xl font-bold text-sm shadow-lg shadow-red-500/30 writing-vertical tracking-wider">
                    FINISH
                  </div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center p-16">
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

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-slate-800/80 backdrop-blur-sm px-6 py-3 rounded-full border border-slate-700">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-b from-amber-400 to-orange-500 shadow-md shadow-orange-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Easy
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-b from-pink-400 to-fuchsia-600 shadow-md shadow-fuchsia-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Medium
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500 shadow-md shadow-blue-500/30" />
                    <span className="text-slate-300 text-sm font-medium">
                      Hard
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Panel - 50% */}
            <div className="flex-1 basis-1/2 flex flex-col gap-4 lg:max-h-[calc(100vh-180px)] overflow-y-auto">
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
                  {ENABLE_SKIP_QUESTION && (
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
                      <p className="text-slate-800 text-sm mb-3">
                        {gameData.banner.subtitle}
                      </p>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-700">
                          Round {gameData.banner.currentRound}/
                          {gameData.banner.totalRounds}
                        </span>
                        <span className="text-slate-700 font-medium">
                          {progressPercent}% Complete
                        </span>
                      </div>
                      <div className="h-2 bg-amber-600/30 rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full bg-slate-900 transition-all duration-500 rounded-full"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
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
                      <button
                        onClick={handleResetGame}
                        className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Reset Game
                      </button>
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
                          <p className="text-slate-700 text-sm">
                            Level {gameData.player.level}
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

                  <LeaderboardPanel
                    currentUsername={gameData.player.name}
                    refreshKey={leaderboardRefreshKey}
                  />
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

      {gameComplete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 rounded-3xl p-1 shadow-2xl shadow-amber-500/30">
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-[22px] p-8 max-w-md w-full text-center">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Trophy className="w-14 h-14 text-white drop-shadow-lg" />
              </div>
              <h2 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">
                Victory!
              </h2>
              <p className="text-white/90 text-lg mb-6">
                You've conquered the quest and claimed the treasure!
              </p>
              <div className="bg-white/20 rounded-xl p-4 mb-6">
                <p className="text-white/80 text-sm">Final Score</p>
                <p className="text-white text-3xl font-bold">{score}</p>
                <p className="text-white/70 text-sm mt-1">
                  {completedCount} / {totalTiles} tiles completed
                </p>
              </div>
              <button
                onClick={handleResetGame}
                className="bg-white text-orange-600 hover:bg-orange-50 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:scale-105"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePage;
