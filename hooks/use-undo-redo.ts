"use client"

import { useState, useCallback } from "react"

export function useUndoRedo<T>(initialState: T) {
  const [state, setState] = useState({
    history: [initialState],
    currentIndex: 0,
  })

  const pushState = useCallback((newState: T) => {
    console.log("📚 pushState called with:", Array.isArray(newState) ? `array[${newState.length}]` : newState)

    setState((prev) => {
      const currentState = prev.history[prev.currentIndex]

      // 현재 상태와 동일하면 히스토리에 추가하지 않음
      if (JSON.stringify(newState) === JSON.stringify(currentState)) {
        console.log("📚 State unchanged, skipping push")
        return prev
      }

      // 현재 인덱스 이후의 히스토리 제거하고 새 상태 추가
      const newHistory = prev.history.slice(0, prev.currentIndex + 1)
      newHistory.push(newState)

      // 히스토리 크기 제한 (50개)
      if (newHistory.length > 50) {
        newHistory.shift()
        const newIndex = Math.max(0, prev.currentIndex)
        console.log("📚 History trimmed, new index:", newIndex, "new length:", newHistory.length)
        return {
          history: newHistory,
          currentIndex: newIndex,
        }
      }

      const newIndex = prev.currentIndex + 1
      console.log("📚 New state:", { newIndex, historyLength: newHistory.length })

      return {
        history: newHistory,
        currentIndex: newIndex,
      }
    })
  }, [])

  const undo = useCallback(() => {
    console.log("↩️ Undo called")
    let result: T | null = null

    setState((prev) => {
      if (prev.currentIndex > 0) {
        const newIndex = prev.currentIndex - 1
        result = prev.history[newIndex]
        console.log("↩️ Undo to index:", newIndex, "elements:", Array.isArray(result) ? result.length : "not array")
        return {
          ...prev,
          currentIndex: newIndex,
        }
      }
      console.log("↩️ Cannot undo - at beginning")
      result = prev.history[prev.currentIndex]
      return prev
    })

    return result!
  }, [])

  const redo = useCallback(() => {
    console.log("↪️ Redo called")
    let result: T | null = null

    setState((prev) => {
      if (prev.currentIndex < prev.history.length - 1) {
        const newIndex = prev.currentIndex + 1
        result = prev.history[newIndex]
        console.log("↪️ Redo to index:", newIndex, "elements:", Array.isArray(result) ? result.length : "not array")
        return {
          ...prev,
          currentIndex: newIndex,
        }
      }
      console.log("↪️ Cannot redo - at end")
      result = prev.history[prev.currentIndex]
      return prev
    })

    return result!
  }, [])

  const canUndo = state.currentIndex > 0
  const canRedo = state.currentIndex < state.history.length - 1
  const currentState = state.history[state.currentIndex] || initialState

  console.log("📚 useUndoRedo state:", {
    historyLength: state.history.length,
    currentIndex: state.currentIndex,
    canUndo,
    canRedo,
    currentStateLength: Array.isArray(currentState) ? currentState.length : "not array",
  })

  return {
    currentState,
    pushState,
    undo,
    redo,
    canUndo,
    canRedo,
  }
}
