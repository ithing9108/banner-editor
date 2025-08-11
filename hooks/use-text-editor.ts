"use client"

import { useState, useCallback } from "react"

export function useTextEditor() {
  const [editingElement, setEditingElement] = useState<string | null>(null)
  const [editingText, setEditingText] = useState("")

  const startEditing = useCallback((elementId: string, currentText: string) => {
    setEditingElement(elementId)
    setEditingText(currentText)
  }, [])

  const stopEditing = useCallback(() => {
    setEditingElement(null)
    setEditingText("")
  }, [])

  const updateText = useCallback((text: string) => {
    setEditingText(text)
  }, [])

  return {
    editingElement,
    editingText,
    startEditing,
    stopEditing,
    updateText,
  }
}
