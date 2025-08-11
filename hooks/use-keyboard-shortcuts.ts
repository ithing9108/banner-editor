"use client"

import { useEffect } from "react"

interface KeyboardShortcutsProps {
  selectedElement: string | null
  onDelete: () => void
  onEscape: () => void
  onUndo: () => void
  onRedo: () => void
  onCopy: () => void
  onPaste: () => void
}

export function useKeyboardShortcuts({
  selectedElement,
  onDelete,
  onEscape,
  onUndo,
  onRedo,
  onCopy,
  onPaste,
}: KeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력 필드에서는 단축키 비활성화
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      switch (e.key) {
        case "Delete":
        case "Backspace":
          if (selectedElement) {
            e.preventDefault()
            onDelete()
          }
          break
        case "Escape":
          e.preventDefault()
          onEscape()
          break
        case "z":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault()
            if (e.shiftKey) {
              onRedo()
            } else {
              onUndo()
            }
          }
          break
        case "c":
          if ((e.ctrlKey || e.metaKey) && selectedElement) {
            e.preventDefault()
            onCopy()
          }
          break
        case "v":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault()
            onPaste()
          }
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [selectedElement, onDelete, onEscape, onUndo, onRedo, onCopy, onPaste])
}
