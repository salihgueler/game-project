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

// Flat-top hexagon geometry constants for honeycomb pattern with gap
// For a flat-top hexagon: width = 80px, height = 70px
// Horizontal spacing = width * 0.75 + gap (hexagons interlock at angled edges)
// Vertical spacing = height + gap (rows stack with offset)
// Odd columns are offset DOWN by half the height
const HEX_WIDTH = 80; // Width of flat-top hexagon
const HEX_HEIGHT = 70; // Height of flat-top hexagon
const GAP = 4; // Gap between hexagons
const HEX_HORIZ_SPACING = HEX_WIDTH * 0.75 + GAP; // 64px - interlocking horizontal spacing
const HEX_VERT_SPACING = HEX_HEIGHT + GAP; // 74px - vertical spacing between rows

// Natural (unscaled) pixel size of the rendered board for a given set of tiles.
// Exported so callers (e.g. GamePage) can compute an accurate fit-to-container
// scale instead of relying on hardcoded estimates.
export function getBoardDimensions(tiles: TileState[]): {
  width: number;
  height: number;
} {
  if (tiles.length === 0) {
    return { width: HEX_WIDTH, height: HEX_HEIGHT };
  }
  const maxCol = Math.max(...tiles.map((t) => t.col));
  const maxRow = Math.max(...tiles.map((t) => t.row));
  return {
    width: maxCol * HEX_HORIZ_SPACING + HEX_WIDTH,
    height: maxRow * HEX_VERT_SPACING + HEX_HEIGHT + HEX_VERT_SPACING / 2,
  };
}

export function GameBoard({
  onTileClick,
  tiles,
  currentTileId,
}: GameBoardProps) {
  // Calculate tile position based on col and row
  // For flat-top hex grid: odd columns are offset DOWN by half the height
  const getTilePosition = (col: number, row: number) => {
    const isOddCol = col % 2 === 1;
    const x = col * HEX_HORIZ_SPACING;
    const y = row * HEX_VERT_SPACING + (isOddCol ? HEX_HEIGHT / 2 : 0);
    return { x, y };
  };

  // Calculate board dimensions for SVG
  const { width: boardWidth, height: boardHeight } = getBoardDimensions(tiles);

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
              disabled={tile.status === "locked" || tile.status === "completed"}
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
  tilesPerColumn: number; // Height: tiles per column (n in even cols, n-1 in odd cols)
}

// Generate a honeycomb hex board column by column (width x height)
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
    const isOddCol = col % 2 === 1;
    // Even columns have n tiles, odd columns have n-1 tiles
    const tilesInThisCol = isOddCol ? tilesPerColumn - 1 : tilesPerColumn;

    for (let row = 0; row < tilesInThisCol; row++) {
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

  // Build connections for pointy-top honeycomb pattern
  tiles.forEach((tile) => {
    const { row, col } = tile;
    const isOddCol = col % 2 === 1;

    // Connect to tiles in the next column (col + 1) - diagonal movement
    const nextColTiles = tiles.filter((t) => t.col === col + 1);

    nextColTiles.forEach((nextTile) => {
      if (isOddCol) {
        // From odd column: connect to same row and row+1 in even column
        if (nextTile.row === row || nextTile.row === row + 1) {
          tile.connections.push(nextTile.id);
        }
      } else {
        // From even column: connect to same row and row-1 in odd column
        if (nextTile.row === row || nextTile.row === row - 1) {
          tile.connections.push(nextTile.id);
        }
      }
    });

    // Connect to vertical neighbors (same column, adjacent rows)
    const verticalNeighbors = tiles.filter(
      (t) => t.col === col && Math.abs(t.row - row) === 1,
    );
    verticalNeighbors.forEach((neighbor) => {
      if (!tile.connections.includes(neighbor.id)) {
        tile.connections.push(neighbor.id);
      }
    });
  });

  return tiles;
}

export function useGameLogic(
  initialTiles: TileState[],
  columns: number = 7,
  restoredGameComplete: boolean = false,
) {
  const [tiles, setTiles] = useState<TileState[]>(initialTiles);
  const [currentTileId, setCurrentTileId] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(restoredGameComplete);

  const completeTile = useCallback(
    (tileId: string) => {
      setTiles((prevTiles) => {
        // Find the tile being completed to get its connections
        const tileToComplete = prevTiles.find((t) => t.id === tileId);
        const connectedIds = tileToComplete?.connections ?? [];

        // Immutably update all tiles in a single pass
        const newTiles = prevTiles.map((tile) => {
          if (tile.id === tileId) {
            return { ...tile, status: "completed" as const };
          }
          if (tile.status === "locked" && connectedIds.includes(tile.id)) {
            return { ...tile, status: "available" as const };
          }
          return tile;
        });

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

  return {
    tiles,
    currentTileId,
    gameComplete,
    selectTile,
    completeTile,
  };
}

export default GameBoard;
