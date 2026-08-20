import { useState, useCallback } from 'react'

export function useGameHistory<T>(initialState: T) {
  const [history, setHistory] = useState<T[]>([])

  const pushState = useCallback((newState: T) => {
    setHistory(prev => [...prev, newState])
  }, [])

  const undo = useCallback(() => {
    if (history.length === 0) return null
    const newHistory = [...history]
    const prevState = newHistory.pop()!
    setHistory(newHistory)
    return prevState
  }, [history])

  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  return {
    history,
    pushState,
    undo,
    canUndo: history.length > 0,
    clearHistory
  }
}
