import { useState, useCallback } from "react";
import { HexagonTile, type DifficultyLevel } from "./HexagonTile";
import { Star, Lock, CheckCircle, Play } from "lucide-react";

export interface TileState {
  id: string;
  row: number;
  col: number;
  difficulty: DifficultyLevel;
  title: string;
  description: string;
  status: "locked" | "available" | "current" | "completed";
  connections: string[]; // IDs of tiles this connects to (moving right)
}

interface GameBoardProps {
  onTileClick: (tile: TileState) => void;
  tiles: TileState[];
  currentTileId: string | null;
}

function getOverlayIcon(status: TileState["status"]) {
  switch (status) {
    case "completed":
      return <CheckCircle className="w-7 h-7 text-white drop-shadow-lg" />;
    case "current":
      return <Play className="w-7 h-7 text-white drop-shadow-lg fill-white" />;
    case "locked":
      return <Lock className="w-6 h-6 text-white/70 drop-shadow-lg" />;
    case "available":
      return <Star className="w-6 h-6 text-white/80 drop-shadow-lg" />;
    default:
      return null;
  }
}

export function GameBoard({
  onTileClick,
  tiles,
  currentTileId,
}: GameBoardProps) {
  // Group tiles by row for rendering
  const rows = tiles.reduce<Record<number, TileState[]>>((acc, tile) => {
    if (!acc[tile.row]) acc[tile.row] = [];
    acc[tile.row].push(tile);
    return acc;
  }, {});

  const sortedRowKeys = Object.keys(rows)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="relative flex justify-center items-center">
      {/* Connection lines SVG overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        {tiles.map((tile) =>
          tile.connections.map((targetId) => {
            const target = tiles.find((t) => t.id === targetId);
            if (!target) return null;

            // Calculate positions based on row/col
            const tileWidth = 88;
            const tileHeight = 76;
            const rowOffset = 44;

            const x1 =
              tile.col * tileWidth +
              (tile.row % 2 === 1 ? rowOffset : 0) +
              tileWidth / 2;
            const y1 = tile.row * tileHeight + tileHeight / 2;
            const x2 =
              target.col * tileWidth +
              (target.row % 2 === 1 ? rowOffset : 0) +
              tileWidth / 2;
            const y2 = target.row * tileHeight + tileHeight / 2;

            const isActive =
              tile.status === "completed" || tile.status === "current";

            return (
              <line
                key={`${tile.id}-${targetId}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isActive ? "#fbbf24" : "#475569"}
                strokeWidth={isActive ? 4 : 2}
                strokeDasharray={isActive ? "0" : "8 4"}
                opacity={isActive ? 1 : 0.5}
              />
            );
          }),
        )}
      </svg>

      {/* Hexagon tiles */}
      <div className="relative z-10 flex flex-col items-center">
        {sortedRowKeys.map((rowIndex) => {
          const rowTiles = rows[rowIndex].sort((a, b) => a.col - b.col);
          const isOffsetRow = rowIndex % 2 === 1;

          return (
            <div
              key={rowIndex}
              className="flex gap-2"
              style={{
                marginLeft: isOffsetRow ? "44px" : "0",
                marginTop: rowIndex > 0 ? "-18px" : "0",
              }}
            >
              {rowTiles.map((tile) => (
                <HexagonTile
                  key={tile.id}
                  difficulty={tile.difficulty}
                  title={tile.title}
                  description={tile.description}
                  overlay={getOverlayIcon(tile.status)}
                  onClick={() => onTileClick(tile)}
                  disabled={tile.status === "locked"}
                  className={
                    tile.id === currentTileId
                      ? "ring-4 ring-yellow-400 ring-offset-2 ring-offset-slate-800 rounded-full"
                      : ""
                  }
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface BoardConfig {
  columns: number;
  tilesPerColumn: number;
}

// Generate a hex board with configurable columns and tiles per column
// Even rows have n tiles, odd rows have n-1 tiles
export function generateBoard(
  config: BoardConfig = { columns: 7, tilesPerColumn: 5 },
): TileState[] {
  const { columns, tilesPerColumn } = config;
  const difficulties: DifficultyLevel[] = ["easy", "medium", "hard"];
  const tiles: TileState[] = [];

  let tileIndex = 0;

  // Generate tiles column by column
  for (let col = 0; col < columns; col++) {
    // Determine number of rows for this column
    // Even rows (0, 2, 4...) have tilesPerColumn tiles
    // Odd rows (1, 3, 5...) have tilesPerColumn - 1 tiles
    const totalRows = tilesPerColumn + (tilesPerColumn - 1); // Total possible row positions

    for (let row = 0; row < totalRows; row++) {
      const isOddRow = row % 2 === 1;

      // Skip if odd row and we're at the last position (since odd rows have n-1 tiles)
      // For odd rows, we only place tiles at positions 0 to tilesPerColumn-2
      if (isOddRow) {
        // Odd rows have tilesPerColumn - 1 tiles
        // We need to check if this column position is valid for odd rows
        continue; // We'll handle odd rows separately
      }

      const difficulty = difficulties[Math.floor(Math.random() * 3)];
      tiles.push({
        id: `tile-${col}-${row}`,
        row,
        col,
        difficulty,
        title: `Question ${tileIndex + 1}`,
        description: `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} difficulty challenge`,
        status: col === 0 ? "available" : "locked",
        connections: [],
      });
      tileIndex++;
    }

    // Now add odd row tiles
    for (let row = 1; row < totalRows; row += 2) {
      const difficulty = difficulties[Math.floor(Math.random() * 3)];
      tiles.push({
        id: `tile-${col}-${row}`,
        row,
        col,
        difficulty,
        title: `Question ${tileIndex + 1}`,
        description: `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} difficulty challenge`,
        status: col === 0 ? "available" : "locked",
        connections: [],
      });
      tileIndex++;
    }
  }

  // Build connections (left to right, connecting to adjacent tiles in next column)
  tiles.forEach((tile) => {
    const nextColTiles = tiles.filter((t) => t.col === tile.col + 1);

    nextColTiles.forEach((nextTile) => {
      // Connect if rows are adjacent (within 1 row difference for hex grid)
      const rowDiff = Math.abs(tile.row - nextTile.row);
      if (rowDiff <= 1) {
        tile.connections.push(nextTile.id);
      }
    });
  });

  return tiles;
}

export function useGameLogic(initialTiles: TileState[], columns: number = 7) {
  const [tiles, setTiles] = useState<TileState[]>(initialTiles);
  const [currentTileId, setCurrentTileId] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);

  const completeTile = useCallback(
    (tileId: string) => {
      setTiles((prevTiles) => {
        const newTiles = prevTiles.map((tile) => {
          if (tile.id === tileId) {
            return { ...tile, status: "completed" as const };
          }
          return tile;
        });

        // Unlock connected tiles
        const completedTile = newTiles.find((t) => t.id === tileId);
        if (completedTile) {
          completedTile.connections.forEach((connectedId) => {
            const connectedTile = newTiles.find((t) => t.id === connectedId);
            if (connectedTile && connectedTile.status === "locked") {
              connectedTile.status = "available";
            }
          });
        }

        // Check if game is complete (any tile in last column is completed)
        const lastColTiles = newTiles.filter((t) => t.col === columns - 1);
        if (lastColTiles.some((t) => t.status === "completed")) {
          setGameComplete(true);
        }

        return newTiles;
      });

      setCurrentTileId(null);
    },
    [columns],
  );

  const selectTile = useCallback((tile: TileState) => {
    if (tile.status === "locked") return;

    setTiles((prevTiles) =>
      prevTiles.map((t) => ({
        ...t,
        status:
          t.id === tile.id && t.status === "available"
            ? "current"
            : t.status === "current" && t.id !== tile.id
              ? "available"
              : t.status,
      })),
    );

    setCurrentTileId(tile.id);
  }, []);

  const resetGame = useCallback((config?: BoardConfig) => {
    const newTiles = generateBoard(config);
    setTiles(newTiles);
    setCurrentTileId(null);
    setGameComplete(false);
  }, []);

  return {
    tiles,
    currentTileId,
    gameComplete,
    selectTile,
    completeTile,
    resetGame,
  };
}

export default GameBoard;
