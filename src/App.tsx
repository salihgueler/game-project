import { useState } from "react";
import {
  HexagonTile,
  type DifficultyLevel,
} from "@/components/game/HexagonTile";
import { Star, Lock, Trophy, HelpCircle } from "lucide-react";
import "./App.css";

interface TileData {
  id: number;
  difficulty: DifficultyLevel;
  title: string;
  description: string;
  overlay?: "star" | "lock" | "trophy" | "help" | null;
}

// Sample tile data for showcase
const sampleTiles: TileData[] = [
  {
    id: 1,
    difficulty: "easy",
    title: "Basic Math",
    description: "Simple addition problem",
    overlay: null,
  },
  {
    id: 2,
    difficulty: "easy",
    title: "Completed!",
    description: "You got this one right",
    overlay: "star",
  },
  {
    id: 3,
    difficulty: "medium",
    title: "Geography",
    description: "Name the capital city",
    overlay: null,
  },
  {
    id: 4,
    difficulty: "medium",
    title: "Locked",
    description: "Complete previous tiles first",
    overlay: "lock",
  },
  {
    id: 5,
    difficulty: "hard",
    title: "Science",
    description: "Advanced physics question",
    overlay: null,
  },
  {
    id: 6,
    difficulty: "hard",
    title: "Champion!",
    description: "Perfect score achieved",
    overlay: "trophy",
  },
  {
    id: 7,
    difficulty: "easy",
    title: "Hint Available",
    description: "Use a hint for this one",
    overlay: "help",
  },
  {
    id: 8,
    difficulty: "medium",
    title: "History",
    description: "World War II question",
    overlay: null,
  },
  {
    id: 9,
    difficulty: "hard",
    title: "Literature",
    description: "Classic novel analysis",
    overlay: "star",
  },
];

function getOverlayIcon(overlay: TileData["overlay"]) {
  switch (overlay) {
    case "star":
      return <Star className="w-8 h-8 text-white drop-shadow-lg fill-white" />;
    case "lock":
      return <Lock className="w-8 h-8 text-white drop-shadow-lg" />;
    case "trophy":
      return (
        <Trophy className="w-8 h-8 text-yellow-300 drop-shadow-lg fill-yellow-300" />
      );
    case "help":
      return <HelpCircle className="w-8 h-8 text-white drop-shadow-lg" />;
    default:
      return null;
  }
}

function App() {
  const [selectedTile, setSelectedTile] = useState<TileData | null>(null);

  const handleTileClick = (tile: TileData) => {
    if (tile.overlay === "lock") return;
    setSelectedTile(tile);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white text-center mb-2">
          Hexagon Tile Showcase
        </h1>
        <p className="text-slate-400 text-center mb-8">
          Hover over tiles to see tooltips, click to open details
        </p>

        {/* Difficulty Legend */}
        <div className="flex justify-center gap-8 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-b from-amber-400 to-orange-500" />
            <span className="text-white text-sm">Easy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-b from-pink-400 to-fuchsia-600" />
            <span className="text-white text-sm">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-b from-cyan-400 to-blue-500" />
            <span className="text-white text-sm">Hard</span>
          </div>
        </div>

        {/* Hexagon Grid - Honeycomb Layout */}
        <div className="flex flex-col items-center gap-1">
          {/* Row 1 */}
          <div className="flex gap-2">
            {sampleTiles.slice(0, 3).map((tile) => (
              <HexagonTile
                key={tile.id}
                difficulty={tile.difficulty}
                title={tile.title}
                description={tile.description}
                overlay={getOverlayIcon(tile.overlay)}
                onClick={() => handleTileClick(tile)}
                disabled={tile.overlay === "lock"}
              />
            ))}
          </div>
          {/* Row 2 - Offset */}
          <div className="flex gap-2 -mt-5 ml-11">
            {sampleTiles.slice(3, 6).map((tile) => (
              <HexagonTile
                key={tile.id}
                difficulty={tile.difficulty}
                title={tile.title}
                description={tile.description}
                overlay={getOverlayIcon(tile.overlay)}
                onClick={() => handleTileClick(tile)}
                disabled={tile.overlay === "lock"}
              />
            ))}
          </div>
          {/* Row 3 */}
          <div className="flex gap-2 -mt-5">
            {sampleTiles.slice(6, 9).map((tile) => (
              <HexagonTile
                key={tile.id}
                difficulty={tile.difficulty}
                title={tile.title}
                description={tile.description}
                overlay={getOverlayIcon(tile.overlay)}
                onClick={() => handleTileClick(tile)}
                disabled={tile.overlay === "lock"}
              />
            ))}
          </div>
        </div>

        {/* Modal for clicked tile */}
        {selectedTile && (
          <div
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
            onClick={() => setSelectedTile(null)}
          >
            <div
              className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <HexagonTile
                  difficulty={selectedTile.difficulty}
                  overlay={getOverlayIcon(selectedTile.overlay)}
                />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedTile.title}
                  </h2>
                  <p className="text-slate-600">{selectedTile.description}</p>
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="text-sm text-slate-500 mb-4">
                  Difficulty:{" "}
                  <span className="font-semibold capitalize">
                    {selectedTile.difficulty}
                  </span>
                </p>
                <p className="text-slate-700">
                  This is where the question content would appear. Click outside
                  or the button below to close.
                </p>
              </div>
              <button
                onClick={() => setSelectedTile(null)}
                className="mt-6 w-full bg-slate-900 text-white py-2 px-4 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
