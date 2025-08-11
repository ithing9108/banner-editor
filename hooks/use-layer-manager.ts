"use client"

import { useCallback } from "react"

export function useLayerManager() {
  const bringToFront = useCallback((elements: any[], elementId: string) => {
    const maxZIndex = Math.max(...elements.map((el) => el.zIndex || 0), 0)
    return elements.map((el) => (el.id === elementId ? { ...el, zIndex: maxZIndex + 1 } : el))
  }, [])

  const sendToBack = useCallback((elements: any[], elementId: string) => {
    const minZIndex = Math.min(...elements.map((el) => el.zIndex || 0), 0)
    return elements.map((el) => (el.id === elementId ? { ...el, zIndex: minZIndex - 1 } : el))
  }, [])

  const bringForward = useCallback((elements: any[], elementId: string) => {
    const element = elements.find((el) => el.id === elementId)
    if (!element) return elements

    const currentZIndex = element.zIndex || 0
    const higherElements = elements.filter((el) => (el.zIndex || 0) > currentZIndex)

    if (higherElements.length === 0) return elements

    const nextZIndex = Math.min(...higherElements.map((el) => el.zIndex || 0))

    return elements.map((el) => {
      if (el.id === elementId) {
        return { ...el, zIndex: nextZIndex + 0.1 }
      } else if (el.zIndex === nextZIndex) {
        return { ...el, zIndex: currentZIndex }
      }
      return el
    })
  }, [])

  const sendBackward = useCallback((elements: any[], elementId: string) => {
    const element = elements.find((el) => el.id === elementId)
    if (!element) return elements

    const currentZIndex = element.zIndex || 0
    const lowerElements = elements.filter((el) => (el.zIndex || 0) < currentZIndex)

    if (lowerElements.length === 0) return elements

    const prevZIndex = Math.max(...lowerElements.map((el) => el.zIndex || 0))

    return elements.map((el) => {
      if (el.id === elementId) {
        return { ...el, zIndex: prevZIndex - 0.1 }
      } else if (el.zIndex === prevZIndex) {
        return { ...el, zIndex: currentZIndex }
      }
      return el
    })
  }, [])

  const normalizeZIndexes = useCallback((elements: any[]) => {
    const sortedElements = [...elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    return sortedElements.map((el, index) => ({ ...el, zIndex: index }))
  }, [])

  return {
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    normalizeZIndexes,
  }
}
