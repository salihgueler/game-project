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
import { MedievalFrame } from "./MedievalFrame";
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
import { LeaderboardPanel } from "./LeaderboardPanel";
import { POINTS_BY_DIFFICULTY, addScore } from "./leaderboard";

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

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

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
      awardPoints(selectedTile.difficulty);
      completeTile(selectedTile.id);
      setShowQuestion(false);
      setSelectedTile(null);
      setCurrentQuestion(null);
    } else {
      breakStreak();
      setFailData({ explanation: currentQuestion.explanation, correctAnswer });
      setShowQuestion(false);
      setShowFailModal(true);
    }
  };

  const handlePass = () => {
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

  const needsEditor =
    currentQuestion &&
    (currentQuestion.type === "coding" ||
      currentQuestion.type === "general-knowledge");

  return (
    <MedievalFrame>
      {/* Header bar */}
      <header className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#f5b800" }}
          >
            <Compass className="w-6 h-6 text-stone-900" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-amber-100">
              {gameData.banner.title}
            </h1>
            <p className="text-stone-500 text-xs hidden sm:block">
              {gameData.banner.subtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{
              backgroundColor: "rgba(92,61,30,0.5)",
              border: "1px solid #5c3d1e",
            }}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-amber-100 font-medium text-sm">
              {gameData.player.score}
            </span>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{
              backgroundColor: "rgba(92,61,30,0.5)",
              border: "1px solid #5c3d1e",
            }}
          >
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-amber-100 font-medium text-sm">
              {gameData.player.streak}x
            </span>
          </div>
        </div>
      </header>

      {/* Main game area */}
      {showQuestion && currentQuestion && selectedTile && needsEditor ? (
        <EditorPanel
          question={
            currentQuestion as CodingQuestion | GeneralKnowledgeQuestion
          }
          tileTitle={selectedTile.title}
          onSubmit={handleSubmitEditorAnswer}
          onPass={handlePass}
        />
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
          {/* Game Board — treasure map */}
          <div className="flex-1 basis-1/2 flex flex-col min-h-0">
            <div
              ref={boardContainerRef}
              className="flex-1 relative treasure-map-bg rounded-lg overflow-hidden"
              style={{
                border: "3px solid #5c3d1e",
                boxShadow: "inset 0 0 30px rgba(0,0,0,0.3)",
              }}
            >
              {/* Compass rose */}
              <div className="compass-rose">
                <svg
                  viewBox="0 0 60 60"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="30"
                    cy="30"
                    r="28"
                    stroke="#8b5a2b"
                    strokeWidth="1"
                    opacity="0.4"
                  />
                  <path
                    d="M30 2 L32 28 L30 30 L28 28 Z"
                    fill="#8b5a2b"
                    opacity="0.3"
                  />
                  <path
                    d="M30 58 L28 32 L30 30 L32 32 Z"
                    fill="#8b5a2b"
                    opacity="0.2"
                  />
                  <path
                    d="M2 30 L28 28 L30 30 L28 32 Z"
                    fill="#8b5a2b"
                    opacity="0.2"
                  />
                  <path
                    d="M58 30 L32 32 L30 30 L32 28 Z"
                    fill="#8b5a2b"
                    opacity="0.3"
                  />
                  <text
                    x="30"
                    y="10"
                    textAnchor="middle"
                    fontSize="6"
                    fill="#8b5a2b"
                    opacity="0.4"
                  >
                    N
                  </text>
                  <text
                    x="30"
                    y="56"
                    textAnchor="middle"
                    fontSize="6"
                    fill="#8b5a2b"
                    opacity="0.4"
                  >
                    S
                  </text>
                  <text
                    x="8"
                    y="33"
                    textAnchor="middle"
                    fontSize="6"
                    fill="#8b5a2b"
                    opacity="0.4"
                  >
                    W
                  </text>
                  <text
                    x="52"
                    y="33"
                    textAnchor="middle"
                    fontSize="6"
                    fill="#8b5a2b"
                    opacity="0.4"
                  >
                    E
                  </text>
                </svg>
              </div>

              {/* Decorative ghost icons on the map */}
              <span
                className="absolute top-3 right-4 text-lg ghost-float opacity-30 z-10"
                style={{ animationDelay: "0.5s" }}
              >
                👻
              </span>
              <span
                className="absolute bottom-12 left-8 text-lg ghost-float opacity-25 z-10"
                style={{ animationDelay: "2s" }}
              >
                👻
              </span>
              <span
                className="absolute top-1/2 right-8 text-sm ghost-float opacity-20 z-10"
                style={{ animationDelay: "3.5s" }}
              >
                👻
              </span>

              {/* Treasure chest decorations */}
              <span className="absolute top-4 left-4 text-lg opacity-30 mystic-glow z-10">
                📦
              </span>
              <span
                className="absolute bottom-4 right-4 text-lg opacity-25 mystic-glow z-10"
                style={{ animationDelay: "1.5s" }}
              >
                📦
              </span>

              {/* START label */}
              <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20">
                <div
                  className="text-stone-900 px-2 py-6 rounded-md font-bold text-xs writing-vertical tracking-wider"
                  style={{
                    backgroundColor: "#4a9e4a",
                    border: "2px solid #2d6b2d",
                  }}
                >
                  START
                </div>
              </div>

              {/* FINISH label */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20">
                <div
                  className="text-white px-2 py-6 rounded-md font-bold text-xs writing-vertical tracking-wider"
                  style={{
                    backgroundColor: "#c0392b",
                    border: "2px solid #922b21",
                  }}
                >
                  FINISH
                </div>
              </div>

              {/* Board */}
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

              {/* Legend */}
              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-4 px-4 py-2 rounded-md"
                style={{
                  backgroundColor: "rgba(26,18,8,0.85)",
                  border: "1px solid #5c3d1e",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background:
                        "linear-gradient(to bottom, #fbbf24, #f97316)",
                    }}
                  />
                  <span className="text-amber-200 text-xs">Easy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background:
                        "linear-gradient(to bottom, #f472b6, #c026d3)",
                    }}
                  />
                  <span className="text-amber-200 text-xs">Medium</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background:
                        "linear-gradient(to bottom, #22d3ee, #3b82f6)",
                    }}
                  />
                  <span className="text-amber-200 text-xs">Hard</span>
                </div>
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="flex-1 basis-1/2 flex flex-col gap-3 lg:max-h-[calc(100vh-180px)] overflow-y-auto">
            {showQuestion &&
            currentQuestion &&
            selectedTile &&
            currentQuestion.type === "multiple-choice" ? (
              <QuestionPanel
                question={currentQuestion}
                tileTitle={selectedTile.title}
                onSubmit={handleSubmitMultipleChoice}
                onPass={handlePass}
              />
            ) : (
              <>
                {/* Banner */}
                <div className="golden-panel rounded-lg p-4">
                  <h3 className="text-stone-900 text-base font-bold flex items-center gap-2 mb-2">
                    <Compass className="w-5 h-5" />
                    {gameData.banner.title}
                  </h3>
                  <p className="text-stone-800 text-sm mb-2">
                    {gameData.banner.subtitle}
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-700">
                      Round {gameData.banner.currentRound}/
                      {gameData.banner.totalRounds}
                    </span>
                    <span className="text-stone-700 font-medium">
                      {progressPercent}% Complete
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full mt-2 overflow-hidden"
                    style={{ backgroundColor: "rgba(26,18,8,0.2)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: "#1a1208",
                      }}
                    />
                  </div>
                </div>

                {/* Info & Help */}
                <div className="golden-panel rounded-lg p-4 flex-1">
                  <h3 className="text-stone-900 text-base font-bold flex items-center gap-2 mb-2">
                    <HelpCircle className="w-5 h-5" />
                    Information & Help
                  </h3>
                  <p className="text-stone-800 text-sm mb-2">
                    {gameData.gameInfo.objective}
                  </p>
                  <div className="space-y-1">
                    <p className="text-stone-900 font-medium text-xs">Tips:</p>
                    <ul className="space-y-1">
                      {gameData.gameInfo.tips.map((tip, index) => (
                        <li
                          key={index}
                          className="text-stone-700 text-xs flex items-start gap-1.5"
                        >
                          <span className="text-stone-900">•</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={handleResetGame}
                    className="medieval-btn medieval-btn--dark mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Game
                  </button>
                </div>

                {/* Player Details */}
                <div className="golden-panel rounded-lg p-4">
                  <h3 className="text-stone-900 text-base font-bold flex items-center gap-2 mb-3">
                    <User className="w-5 h-5" />
                    Player Details
                  </h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                      style={{ backgroundColor: "#1a1208" }}
                    >
                      {gameData.player.avatar}
                    </div>
                    <div>
                      <p className="text-stone-900 font-bold text-sm">
                        {gameData.player.name}
                      </p>
                      <p className="text-stone-700 text-xs">
                        Level {gameData.player.level}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className="rounded-md p-2 text-center"
                      style={{ backgroundColor: "rgba(26,18,8,0.1)" }}
                    >
                      <Award className="w-4 h-4 mx-auto text-stone-900 mb-1" />
                      <p className="text-stone-900 font-bold text-sm">
                        {gameData.player.score}
                      </p>
                      <p className="text-stone-700 text-xs">Score</p>
                    </div>
                    <div
                      className="rounded-md p-2 text-center"
                      style={{ backgroundColor: "rgba(26,18,8,0.1)" }}
                    >
                      <Zap className="w-4 h-4 mx-auto text-stone-900 mb-1" />
                      <p className="text-stone-900 font-bold text-sm">
                        {gameData.player.streak}x
                      </p>
                      <p className="text-stone-700 text-xs">Streak</p>
                    </div>
                    <div
                      className="col-span-2 rounded-md p-2 text-center"
                      style={{ backgroundColor: "rgba(26,18,8,0.1)" }}
                    >
                      <Clock className="w-4 h-4 mx-auto text-stone-900 mb-1" />
                      <p className="text-stone-900 font-bold text-sm">
                        {gameData.player.timeRemaining}
                      </p>
                      <p className="text-stone-700 text-xs">Time Remaining</p>
                    </div>
                  </div>
                </div>

                <LeaderboardPanel
                  currentUsername={gameData.player.name}
                  refreshKey={leaderboardRefreshKey}
                />
              </>
            )}
          </div>
        </div>
      )}

      {showFailModal && failData && (
        <FailModal
          explanation={failData.explanation}
          correctAnswer={failData.correctAnswer}
          onClose={handleCloseFailModal}
        />
      )}

      {gameComplete && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div
            className="rounded-lg p-1 shadow-2xl"
            style={{ border: "4px solid #5c3d1e", backgroundColor: "#1a1208" }}
          >
            <div className="golden-panel rounded-md p-8 max-w-md w-full text-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: "rgba(26,18,8,0.15)" }}
              >
                <Trophy className="w-12 h-12 text-stone-900" />
              </div>
              <h2 className="text-3xl font-bold text-stone-900 mb-2">
                Victory!
              </h2>
              <p className="text-stone-700 text-base mb-4">
                You&apos;ve conquered the quest and claimed the treasure!
              </p>
              <div
                className="rounded-lg p-3 mb-4"
                style={{ backgroundColor: "rgba(26,18,8,0.1)" }}
              >
                <p className="text-stone-600 text-sm">Final Score</p>
                <p className="text-stone-900 text-3xl font-bold">{score}</p>
                <p className="text-stone-600 text-sm mt-1">
                  {completedCount} / {totalTiles} tiles completed
                </p>
              </div>
              <button
                onClick={handleResetGame}
                className="medieval-btn medieval-btn--dark px-8 py-3 rounded-lg font-bold text-lg"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </MedievalFrame>
  );
}

export default GamePage;
