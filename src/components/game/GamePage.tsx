import { useState } from "react";
import {
  GameBoard,
  generateBoard,
  useGameLogic,
  type TileState,
  type BoardConfig,
} from "./GameBoard";
import {
  Trophy,
  RotateCcw,
  HelpCircle,
  User,
  Zap,
  Target,
  Clock,
  Award,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data for the game page
const mockGameData = {
  banner: {
    title: "Treasure Hunt Quest",
    subtitle: "Navigate the mystical islands to find the hidden treasure",
    currentRound: 3,
    totalRounds: 10,
  },
  player: {
    name: "Captain Jack",
    avatar: "🏴‍☠️",
    level: 12,
    score: 2450,
    streak: 5,
    timeRemaining: "12:45",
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

const defaultBoardConfig: BoardConfig = {
  columns: 7,
  tilesPerColumn: 5,
};

interface GamePageProps {
  gameData?: typeof mockGameData;
  boardConfig?: BoardConfig;
}

export function GamePage({
  gameData = mockGameData,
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
  const [showQuestion, setShowQuestion] = useState(false);

  const completedCount = tiles.filter((t) => t.status === "completed").length;
  const totalTiles = tiles.length;
  const progressPercent = Math.round((completedCount / totalTiles) * 100);

  const handleTileClick = (tile: TileState) => {
    if (tile.status === "locked") return;
    selectTile(tile);
    setSelectedTile(tile);
    setShowQuestion(true);
  };

  const handleAnswerQuestion = (correct: boolean) => {
    if (selectedTile && correct) {
      completeTile(selectedTile.id);
    }
    setShowQuestion(false);
    setSelectedTile(null);
  };

  const handleCloseQuestion = () => {
    setShowQuestion(false);
    setSelectedTile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-4 md:p-6 flex items-center">
      {/* Outer decorative frame */}
      <div className="border-4 border-amber-700 rounded-lg p-2 bg-amber-900/20 shadow-2xl">
        <div className="border-2 border-amber-600/50 rounded-md p-4 md:p-6">
          {/* Main Layout: Board Left, Info Right */}
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left: Game Board Section - wraps content */}
            <div className="shrink-0">
              <div className="relative bg-slate-900/50 rounded-2xl p-4 md:p-6 border border-slate-700">
                {/* Start Label */}
                <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20">
                  <div className="bg-green-500 text-white px-2 py-6 rounded-lg font-bold text-xs shadow-lg writing-vertical">
                    START
                  </div>
                </div>

                {/* Finish Label */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 z-20">
                  <div className="bg-red-500 text-white px-2 py-6 rounded-lg font-bold text-xs shadow-lg writing-vertical">
                    FINISH
                  </div>
                </div>

                {/* Board - centered within its container */}
                <div className="flex justify-center items-center py-6 px-12">
                  <GameBoard
                    tiles={tiles}
                    currentTileId={currentTileId}
                    onTileClick={handleTileClick}
                  />
                </div>

                {/* Legend */}
                <div className="flex flex-wrap justify-center gap-3 mt-4 pt-4 border-t border-slate-700">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-gradient-to-b from-amber-400 to-orange-500" />
                    <span className="text-slate-300 text-xs">Easy</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-gradient-to-b from-pink-400 to-fuchsia-600" />
                    <span className="text-slate-300 text-xs">Medium</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-gradient-to-b from-cyan-400 to-blue-500" />
                    <span className="text-slate-300 text-xs">Hard</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Info Panel */}
            <div className="w-full lg:w-80 flex flex-col gap-4">
              {/* Game Banner */}
              <Card className="bg-amber-400 border-amber-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                    <Target className="w-5 h-5" />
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

              {/* Information and Help */}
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
                    <p className="text-slate-900 font-medium text-sm">Tips:</p>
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
                    onClick={() => resetGame(boardConfig)}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Game
                  </button>
                </CardContent>
              </Card>

              {/* Player Details and Status */}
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
                      <p className="text-slate-700 text-xs">Time Remaining</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Question Modal */}
      {showQuestion && selectedTile && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={handleCloseQuestion}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4">
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  selectedTile.difficulty === "easy"
                    ? "bg-amber-100 text-amber-700"
                    : selectedTile.difficulty === "medium"
                      ? "bg-pink-100 text-pink-700"
                      : "bg-blue-100 text-blue-700"
                }`}
              >
                {selectedTile.difficulty.toUpperCase()}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {selectedTile.title}
            </h2>
            <p className="text-slate-600 mb-6">{selectedTile.description}</p>

            <div className="bg-slate-100 rounded-lg p-4 mb-6">
              <p className="text-slate-800 font-medium">
                Sample Question: What is 2 + 2?
              </p>
              <p className="text-slate-500 text-sm mt-2">
                (This is a placeholder - real questions would go here)
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleAnswerQuestion(true)}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                Correct Answer
              </button>
              <button
                onClick={() => handleAnswerQuestion(false)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                Wrong Answer
              </button>
            </div>

            <button
              onClick={handleCloseQuestion}
              className="w-full mt-3 text-slate-500 hover:text-slate-700 py-2 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {gameComplete && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
            <Trophy className="w-20 h-20 text-white mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-2">
              Congratulations!
            </h2>
            <p className="text-white/90 mb-6">
              You've completed the quest and reached the finish line!
            </p>
            <p className="text-white/80 text-sm mb-6">
              Tiles completed: {completedCount} / {totalTiles}
            </p>
            <button
              onClick={() => resetGame(boardConfig)}
              className="bg-white text-orange-600 hover:bg-orange-50 px-6 py-3 rounded-lg font-bold transition-colors"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePage;
