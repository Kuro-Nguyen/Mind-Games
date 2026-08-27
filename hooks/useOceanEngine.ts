import { useState, useCallback, useEffect, useRef } from 'react';
import { OceanLevelConfig } from '../lib/ocean-explorer-levels';

export type CellType = 'empty' | 'fish' | 'port' | 'path';

export interface Position {
  row: number;
  col: number;
}

export interface CellState {
  type: CellType;
  fishId?: string;
  portId?: string;
  order?: number;
}

export interface OceanEngineOptions {
  levelConfig: OceanLevelConfig;
}

export function useOceanEngine({ levelConfig }: OceanEngineOptions) {
  const [board, setBoard] = useState<CellState[][]>([]);
  const boardRef = useRef<CellState[][]>([]);
  const [history, setHistory] = useState<CellState[][][]>([]);
  
  const syncBoard = useCallback((newBoard: CellState[][]) => {
    boardRef.current = newBoard;
    setBoard(newBoard);
  }, []);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPathId, setCurrentPathId] = useState<string | null>(null);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  
  // Track the current sequence of positions for backtracking and adjacency checks
  const currentPathRef = useRef<Position[]>([]);

  const initializeBoard = useCallback(() => {
    const newBoard: CellState[][] = Array(levelConfig.size).fill(null).map(() => 
      Array(levelConfig.size).fill(null).map(() => ({ type: 'empty' }))
    );

    levelConfig.fishes.forEach(fish => {
      newBoard[fish.row][fish.col] = { type: 'fish', fishId: fish.id, order: 0 };
    });

    levelConfig.ports.forEach(port => {
      newBoard[port.row][port.col] = { type: 'port', portId: port.id };
    });

    syncBoard(newBoard);
    setHistory([newBoard]);
    setIsLevelComplete(false);
    setIsDrawing(false);
    setCurrentPathId(null);
    currentPathRef.current = [];
  }, [levelConfig, syncBoard]);

  useEffect(() => {
    initializeBoard();
  }, [initializeBoard]);

  const saveHistory = (newBoard: CellState[][]) => {
    setHistory(prev => [...prev, newBoard]);
  };

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.length <= 1) return prev;
      const newHistory = [...prev];
      newHistory.pop();
      syncBoard(newHistory[newHistory.length - 1]);
      return newHistory;
    });
    setIsDrawing(false);
    setCurrentPathId(null);
    currentPathRef.current = [];
  }, [syncBoard]);

  const reset = useCallback(() => {
    initializeBoard();
  }, [initializeBoard]);

  const checkWinCondition = useCallback((currentBoard: CellState[][]) => {
    let emptyCount = 0;
    
    // Create a map to count cells for each fishId
    const fishPathLengths: Record<string, number> = {};
    const portConnections: Record<string, string> = {}; // portId -> fishId

    for (let r = 0; r < levelConfig.size; r++) {
      for (let c = 0; c < levelConfig.size; c++) {
        const cell = currentBoard[r][c];
        if (cell.type === 'empty') {
          emptyCount++;
        }
        if (cell.fishId) {
          fishPathLengths[cell.fishId] = (fishPathLengths[cell.fishId] || 0) + 1;
        }
        if (cell.type === 'port' && cell.fishId && cell.portId) {
          portConnections[cell.portId] = cell.fishId;
        }
      }
    }

    // Condition 1: 100% of grid filled
    if (emptyCount > 0) return false;

    // Condition 2: All ports connected to exactly one fish and match target length
    for (const port of levelConfig.ports) {
      const connectedFishId = portConnections[port.id];
      if (!connectedFishId) return false;
      
      const length = fishPathLengths[connectedFishId];
      if (length !== port.targetLength) return false;
    }

    return true;
  }, [levelConfig]);

  const startDrawing = useCallback((row: number, col: number) => {
    if (isLevelComplete) return;
    
    const currentBoard = boardRef.current;
    const cell = currentBoard[row]?.[col];
    if (!cell) return;

    if (cell.fishId && (cell.type === 'fish' || cell.type === 'path')) {
      setIsDrawing(true);
      setCurrentPathId(cell.fishId);
      
      const newBoard = currentBoard.map(r => r.map(c => ({...c})));
      
      if (cell.type === 'fish') {
        currentPathRef.current = [{ row, col }];
        let changed = false;
        for (let r = 0; r < levelConfig.size; r++) {
          for (let c = 0; c < levelConfig.size; c++) {
            if (newBoard[r][c].type === 'path' && newBoard[r][c].fishId === cell.fishId) {
              newBoard[r][c] = { type: 'empty' };
              changed = true;
            }
            if (newBoard[r][c].type === 'port' && newBoard[r][c].fishId === cell.fishId) {
              newBoard[r][c].fishId = undefined; // Disconnect
              changed = true;
            }
          }
        }
        if (changed) syncBoard(newBoard);
      } else if (cell.type === 'path') {
        // Trace path from fish to clicked cell
        const fishConfig = levelConfig.fishes.find(f => f.id === cell.fishId);
        if (fishConfig) {
          const path: Position[] = [{ row: fishConfig.row, col: fishConfig.col }];
          let currPos = path[0];
          
          while (currPos.row !== row || currPos.col !== col) {
            const neighbors = [
              { r: currPos.row - 1, c: currPos.col },
              { r: currPos.row + 1, c: currPos.col },
              { r: currPos.row, c: currPos.col - 1 },
              { r: currPos.row, c: currPos.col + 1 }
            ];
            
            let foundNext = false;
            for (const n of neighbors) {
              if (n.r >= 0 && n.r < levelConfig.size && n.c >= 0 && n.c < levelConfig.size) {
                const nCell = currentBoard[n.r][n.c];
                if (nCell.fishId === cell.fishId && nCell.order === path.length) {
                  if (nCell.type === 'path' || nCell.type === 'port') {
                    currPos = { row: n.r, col: n.c };
                    path.push(currPos);
                    foundNext = true;
                    break;
                  }
                }
              }
            }
            if (!foundNext) break;
          }
          
          currentPathRef.current = path;
          
          let changed = false;
          for (let r = 0; r < levelConfig.size; r++) {
            for (let c = 0; c < levelConfig.size; c++) {
              if (newBoard[r][c].fishId === cell.fishId) {
                const inPath = path.some(p => p.row === r && p.col === c);
                if (!inPath) {
                  if (newBoard[r][c].type === 'path') {
                    newBoard[r][c] = { type: 'empty' };
                    changed = true;
                  } else if (newBoard[r][c].type === 'port') {
                    newBoard[r][c].fishId = undefined;
                    changed = true;
                  }
                }
              }
            }
          }
          if (changed) syncBoard(newBoard);
        }
      }
    }
  }, [isLevelComplete, levelConfig, syncBoard]);

  const continueDrawing = useCallback((row: number, col: number) => {
    if (!isDrawing || !currentPathId || isLevelComplete) return;
    
    // Bounds check
    if (row < 0 || row >= levelConfig.size || col < 0 || col >= levelConfig.size) return;

    const path = currentPathRef.current;
    if (path.length === 0) return;

    const currentBoard = boardRef.current;

    // Check if we dragged back over our own current path
    const existingIndex = path.findIndex(p => p.row === row && p.col === col);
    if (existingIndex !== -1) {
      // Truncate the path up to this index
      const newBoard = currentBoard.map(r => r.map(c => ({...c})));
      
      for (let i = existingIndex + 1; i < path.length; i++) {
        const removedPos = path[i];
        const removedCell = newBoard[removedPos.row][removedPos.col];
        if (removedCell.type === 'port') {
          removedCell.fishId = undefined;
        } else if (removedCell.type === 'path') {
          newBoard[removedPos.row][removedPos.col] = { type: 'empty' };
        }
      }
      
      currentPathRef.current = path.slice(0, existingIndex + 1);
      syncBoard(newBoard);
      return;
    }

    const lastPos = path[path.length - 1];
    
    // Check adjacency (up/down/left/right, no diagonals)
    const isAdjacent = Math.abs(row - lastPos.row) + Math.abs(col - lastPos.col) === 1;
    if (!isAdjacent) return;

    const cell = currentBoard[row][col];

    // Must not intersect with itself or other paths
    if (cell.type === 'path' || (cell.type === 'fish' && cell.fishId !== currentPathId) || (cell.type === 'port' && cell.fishId)) {
      return;
    }

    // Valid move
    const newBoard = currentBoard.map(r => r.map(c => ({...c})));
    
    if (cell.type === 'empty') {
      newBoard[row][col] = { type: 'path', fishId: currentPathId, order: path.length };
      path.push({ row, col });
      syncBoard(newBoard);
    } else if (cell.type === 'port') {
      newBoard[row][col] = { ...cell, fishId: currentPathId, order: path.length };
      path.push({ row, col });
      syncBoard(newBoard);
      
      // Stop drawing automatically when reaching a port
      setIsDrawing(false);
      saveHistory(newBoard);
      if (checkWinCondition(newBoard)) {
        setIsLevelComplete(true);
      }
    }
  }, [isDrawing, currentPathId, isLevelComplete, levelConfig, checkWinCondition, syncBoard]);

  const stopDrawing = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false);
      const currentBoard = boardRef.current;
      // Save to history when a drawing interaction finishes, even if it didn't hit a port
      saveHistory(currentBoard);
      if (checkWinCondition(currentBoard)) {
        setIsLevelComplete(true);
      }
    }
  }, [isDrawing, checkWinCondition]);

  return {
    board,
    history,
    isLevelComplete,
    startDrawing,
    continueDrawing,
    stopDrawing,
    undo,
    reset
  };
}
