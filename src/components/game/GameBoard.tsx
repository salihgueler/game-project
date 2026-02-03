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

// Hexagon geometry constants for proper tessellation
// For a pointy-top hexagon with width W and height H:
// Horizontal spacing = W * 0.75 (so the angled edges touch)
// Vertical spacing = H (full height between rows in same column)
// Odd column offset = H * 0.5 (half height down)
const HEX_WIDTH = 80; // Width of hexagon
const HEX_HEIGHT = 92; // Height of hexagon (matches HexagonTile)
const HEX_HORIZ_SPACING = HEX_WIDTH * 0.75; // 60px - horizontal distance between column centers
const HEX_VERT_SPACING = HEX_HEIGHT; // Full height between tiles in same column

export function GameBoard({
  onTileClick,
  tiles,
  currentTileId,
}: GameBoardProps) {
  // Calculate tile position based on col and row
  const getTilePosition = (col: number, row: number) => {
    // Odd columns are offset down by half the hex height
    const isOddCol = col % 2 === 1;
    const x = col * HEX_HORIZ_SPACING;
    const y = row * HEX_VERT_SPACING + (isOddCol ? HEX_HEIGHT / 2 : 0);
    return { x, y };
  };

  // Calculate board dimensions for SVG
  const maxCol = Math.max(...tiles.map((t) => t.col));
  const maxRow = Math.max(...tiles.map((t) => t.row));
  const boardWidth = maxCol * HEX_HORIZ_SPACING + HEX_WIDTH;
  const boardHeight = maxRow * HEX_VERT_SPACING + HEX_HEIGHT + HEX_HEIGHT / 2;

  return (
    <div
      className="relative"
      style={{ width: boardWidth, height: boardHeight }}
    >
      {/* Connection lines SVG overlay */}
      <svg
        className="absolute inset-0 pointer-events-none z-0"
        width={boardWidth}
        height={boardHeight}
      >
        {tiles.map((tile) =>
          tile.connections.map((targetId) => {
            const target = tiles.find((t) => t.id === targetId);
            if (!target) return null;

            const pos1 = getTilePosition(tile.col, tile.row);
            const pos2 = getTilePosition(target.col, target.row);

            // Center of each hexagon
            const x1 = pos1.x + HEX_WIDTH / 2;
            const y1 = pos1.y + HEX_HEIGHT / 2;
            const x2 = pos2.x + HEX_WIDTH / 2;
            const y2 = pos2.y + HEX_HEIGHT / 2;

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

      {/* Hexagon tiles - absolutely positioned */}
      {tiles.map((tile) => {
        const pos = getTilePosition(tile.col, tile.row);
        const isEvenCol = tile.col % 2 === 0;
        return (
          <div
            key={tile.id}
            className="absolute z-10"
            style={{
              left: pos.x,
              top: pos.y,
            }}
          >
            <HexagonTile
              difficulty={tile.difficulty}
              title={tile.title}
              description={tile.description}
              overlay={getOverlayIcon(tile.status)}
              onClick={() => onTileClick(tile)}
              disabled={tile.status === "locked"}
              rotated={isEvenCol}
              className={
                tile.id === currentTileId
                  ? "ring-4 ring-yellow-400 ring-offset-2 ring-offset-slate-800 rounded-full"
                  : ""
              }
            />
          </div>
        );
      })}
    </div>
  );
}

export interface BoardConfig {
  columns: number; // Width: number of columns (horizontal)
  tilesPerColumn: number; // Height: tiles per column (vertical)
}

// Generate a Catan-style hex board column by column (width x height)
// columns = width (horizontal count)
// tilesPerColumn = height (n tiles in even columns, n-1 in odd columns)
export function generateBoard(
  config: BoardConfig = { columns: 7, tilesPerColumn: 5 },
): TileState[] {
  const { columns, tilesPerColumn } = config;
  const difficulties: DifficultyLevel[] = ["easy", "medium", "hard"];
  const tiles: TileState[] = [];

  let tileIndex = 0;

  // Generate tiles column by column (left to right)
  for (let col = 0; col < columns; col++) {
    const isOddColumn = col % 2 === 1;
    // Even columns have n tiles, odd columns have n-1 tiles
    const tilesInThisColumn = isOddColumn ? tilesPerColumn - 1 : tilesPerColumn;

    for (let i = 0; i < tilesInThisColumn; i++) {
      // Row index for positioning - sequential within each column
      // The visual offset for odd columns is handled in getTilePosition
      const row = i;

      const difficulty = difficulties[Math.floor(Math.random() * 3)];
      tiles.push({
        id: `tile-${col}-${i}`,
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
    const isCurrentOddCol = tile.col % 2 === 1;

    nextColTiles.forEach((nextTile) => {
      // For hex grid connections:
      // Even col -> Odd col: connect to same row and row-1 (if exists)
      // Odd col -> Even col: connect to same row and row+1 (if exists)
      if (isCurrentOddCol) {
        // Odd to even: connect to row and row+1
        if (nextTile.row === tile.row || nextTile.row === tile.row + 1) {
          tile.connections.push(nextTile.id);
        }
      } else {
        // Even to odd: connect to row and row-1
        if (nextTile.row === tile.row || nextTile.row === tile.row - 1) {
          tile.connections.push(nextTile.id);
        }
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
