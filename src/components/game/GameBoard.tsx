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

// Flat-top hexagon geometry constants for honeycomb pattern with 4px gap
// For a flat-top hexagon: width = 92px, height = 80px
// In honeycomb: horizontal spacing = width * 0.75 + gap (hexagons interlock horizontally)
// Vertical spacing = height * 0.5 + gap (hexagons interlock vertically)
// Odd rows are offset right by half the horizontal spacing
const HEX_WIDTH = 92; // Width of flat-top hexagon
const HEX_HEIGHT = 80; // Height of flat-top hexagon
const GAP = 4; // Gap between hexagons
const HEX_HORIZ_SPACING = HEX_WIDTH * 0.75 + GAP; // 73px - interlocking horizontal spacing
const HEX_VERT_SPACING = HEX_HEIGHT * 0.5 + GAP; // 44px - interlocking vertical spacing

export function GameBoard({
  onTileClick,
  tiles,
  currentTileId,
}: GameBoardProps) {
  // Calculate tile position based on col and row
  // For flat-top hex grid: odd rows are offset to the right
  const getTilePosition = (col: number, row: number) => {
    const isOddRow = row % 2 === 1;
    const x = col * HEX_HORIZ_SPACING + (isOddRow ? HEX_HORIZ_SPACING / 2 : 0);
    const y = row * HEX_VERT_SPACING;
    return { x, y };
  };

  // Calculate board dimensions for SVG
  const maxCol = Math.max(...tiles.map((t) => t.col));
  const maxRow = Math.max(...tiles.map((t) => t.row));
  const boardWidth =
    maxCol * HEX_HORIZ_SPACING + HEX_WIDTH + HEX_HORIZ_SPACING / 2;
  const boardHeight = maxRow * HEX_VERT_SPACING + HEX_HEIGHT;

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
              disabled={tile.status === "locked"}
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
  tilesPerColumn: number; // Height: tiles per column (vertical) - n in even rows, n-1 in odd rows
}

// Generate a honeycomb hex board row by row (width x height)
// columns = width (horizontal count in even rows)
// tilesPerColumn = height (number of rows)
export function generateBoard(
  config: BoardConfig = { columns: 7, tilesPerColumn: 5 },
): TileState[] {
  const { columns, tilesPerColumn } = config;
  const difficulties: DifficultyLevel[] = ["easy", "medium", "hard"];
  const tiles: TileState[] = [];

  let tileIndex = 0;

  // Generate tiles row by row (top to bottom)
  for (let row = 0; row < tilesPerColumn; row++) {
    const isOddRow = row % 2 === 1;
    // Even rows have n tiles, odd rows have n-1 tiles (offset pattern)
    const tilesInThisRow = isOddRow ? columns - 1 : columns;

    for (let col = 0; col < tilesInThisRow; col++) {
      const difficulty = difficulties[Math.floor(Math.random() * 3)];
      tiles.push({
        id: `tile-${col}-${row}`,
        row,
        col,
        difficulty,
        title: `Question ${tileIndex + 1}`,
        description: `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} difficulty challenge`,
        status: col === 0 && row === 0 ? "available" : "locked",
        connections: [],
      });
      tileIndex++;
    }
  }

  // Build connections for honeycomb pattern
  // Each tile connects to adjacent tiles (up to 6 neighbors)
  tiles.forEach((tile) => {
    const { row, col } = tile;
    const isOddRow = row % 2 === 1;

    // Define potential neighbors based on honeycomb geometry
    const neighborOffsets = isOddRow
      ? [
          { dc: 0, dr: -1 }, // top-left
          { dc: 1, dr: -1 }, // top-right
          { dc: -1, dr: 0 }, // left
          { dc: 1, dr: 0 }, // right
          { dc: 0, dr: 1 }, // bottom-left
          { dc: 1, dr: 1 }, // bottom-right
        ]
      : [
          { dc: -1, dr: -1 }, // top-left
          { dc: 0, dr: -1 }, // top-right
          { dc: -1, dr: 0 }, // left
          { dc: 1, dr: 0 }, // right
          { dc: -1, dr: 1 }, // bottom-left
          { dc: 0, dr: 1 }, // bottom-right
        ];

    neighborOffsets.forEach(({ dc, dr }) => {
      const neighborCol = col + dc;
      const neighborRow = row + dr;
      const neighbor = tiles.find(
        (t) => t.col === neighborCol && t.row === neighborRow,
      );
      if (neighbor && !tile.connections.includes(neighbor.id)) {
        tile.connections.push(neighbor.id);
      }
    });
  });

  // Set first column tiles as available (starting points)
  tiles.forEach((tile) => {
    if (tile.col === 0) {
      tile.status = "available";
    }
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
