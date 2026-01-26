import { useState } from "react";
import {
  GameBoard,
  generateBoard,
  useGameLogic,
  type TileState,
} from "@/components/game/GameBoard";
import { Trophy, RotateCcw, Flag, MapPin } from "lucide-react";
import "./App.css";

function App() {
  const [initialTiles] = useState(() => generateBoard());
  const {
    tiles,
    currentTileId,
    gameComplete,
    selectTile,
    completeTile,
    resetGame,
  } = useGameLogic(initialTiles);
  const [selectedTile, setSelectedTile] = useState<TileState | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);

  // Calculate progress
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
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Quest Path
          </h1>
          <p className="text-slate-400">
            Navigate from START to FINISH by answering questions correctly
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 max-w-md mx-auto">
          <div className="flex justify-between text-sm text-slate-400 mb-1">
            <span>Progress</span>
            <span>
              {completedCount} / {totalTiles} tiles
            </span>
          </div>
          <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Game Area */}
        <div className="relative bg-slate-900/50 rounded-2xl p-6 md:p-8 border border-slate-700 overflow-x-auto">
          {/* Start Label */}
          <div className="absolute left-2 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-20">
            <div className="bg-green-500 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-lg flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              START
            </div>
          </div>

          {/* Finish Label */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-20">
            <div className="bg-red-500 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-lg flex items-center gap-1">
              <Flag className="w-4 h-4" />
              FINISH
            </div>
          </div>

          {/* Board Container */}
          <div className="flex justify-center py-8 px-16">
            <GameBoard
              tiles={tiles}
              currentTileId={currentTileId}
              onTileClick={handleTileClick}
            />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-4 pt-4 border-t border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-b from-amber-400 to-orange-500" />
              <span className="text-slate-300 text-sm">Easy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-b from-pink-400 to-fuchsia-600" />
              <span className="text-slate-300 text-sm">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-b from-cyan-400 to-blue-500" />
              <span className="text-slate-300 text-sm">Hard</span>
            </div>
            <div className="w-px h-6 bg-slate-600 hidden md:block" />
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-600 flex items-center justify-center">
                <span className="text-[8px] text-white">🔒</span>
              </div>
              <span className="text-slate-300 text-sm">Locked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-600 flex items-center justify-center">
                <span className="text-[8px] text-white">⭐</span>
              </div>
              <span className="text-slate-300 text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-600 flex items-center justify-center">
                <span className="text-[8px] text-white">✓</span>
              </div>
              <span className="text-slate-300 text-sm">Completed</span>
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <div className="flex justify-center mt-6">
          <button
            onClick={resetGame}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Game
          </button>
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
              onClick={resetGame}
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

export default App;
