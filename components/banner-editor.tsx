"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Trash2, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TextEditor } from "@/components/text-editor"
import { ResizeHandles } from "@/components/resize-handles"
import { useTextEditor } from "@/hooks/use-text-editor"
import { ShapeRenderer } from "@/components/shape-renderer"

interface BannerEditorProps {
  selectedElement: string | null
  setSelectedElement: (id: string | null) => void
  canvasElements: any[]
  setCanvasElements: (elements: any[]) => void
  canvasSize: { width: number; height: number }
}

// 폰트 패밀리 매핑
const FONT_FAMILIES = {
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  nock: "'Nock Sans', sans-serif",
  inter: "'Inter', sans-serif",
  pretendard: "'Pretendard', sans-serif",
  noto: "'Noto Sans KR', sans-serif",
  spoqa: "'Spoqa Han Sans Neo', sans-serif",
  ibm: "'IBM Plex Sans KR', sans-serif",
  montserrat: "'Montserrat', sans-serif",
  opensans: "'Open Sans', sans-serif",
  roboto: "'Roboto', sans-serif",
}

export function BannerEditor({
  selectedElement,
  setSelectedElement,
  canvasElements = [],
  setCanvasElements,
  canvasSize,
}: BannerEditorProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [draggedElement, setDraggedElement] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const { editingElement, editingText, startEditing, stopEditing, updateText } = useTextEditor()

  // Safety check for canvasElements
  const safeCanvasElements = Array.isArray(canvasElements) ? canvasElements : []

  const handleMouseDown = (e: React.MouseEvent, elementId: string) => {
    e.preventDefault()
    setSelectedElement(elementId)
    setDraggedElement(elementId)

    const element = safeCanvasElements.find((el) => el.id === elementId)
    if (element) {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left - (element.x || 0),
          y: e.clientY - rect.top - (element.y || 0),
        })
      }
    }
  }

  const handleDoubleClick = (elementId: string) => {
    const element = safeCanvasElements.find((el) => el.id === elementId)
    if (element && element.type === "text") {
      startEditing(elementId, element.content || "")
    }
  }

  const handleTextEditComplete = () => {
    if (editingElement && setCanvasElements) {
      setCanvasElements(
        safeCanvasElements.map((el) => (el.id === editingElement ? { ...el, content: editingText } : el)),
      )
      stopEditing()
    }
  }

  const handleResize = (elementId: string, newWidth: number, newHeight: number) => {
    console.log("🔧 Resize called:", { elementId, newWidth, newHeight })

    if (!safeCanvasElements || !Array.isArray(safeCanvasElements) || !setCanvasElements) {
      console.error("❌ Missing dependencies for resize")
      return
    }

    // 현재 요소 찾기
    const currentElement = safeCanvasElements.find((el) => el.id === elementId)
    if (!currentElement) {
      console.error("❌ Element not found:", elementId)
      return
    }

    console.log("📋 Current element:", currentElement)

    // 값 검증 및 안전한 기본값 설정
    const validWidth = Math.max(20, Math.min(1000, Number(newWidth) || 100))
    const validHeight = Math.max(20, Math.min(1000, Number(newHeight) || 100))

    console.log("✅ Valid dimensions:", { validWidth, validHeight })

    // 새로운 배열 생성 (기존 속성 모두 보존)
    const updatedElements = safeCanvasElements.map((el) => {
      if (el.id === elementId) {
        const updatedElement = {
          ...el, // 모든 기존 속성 보존
          width: validWidth,
          height: validHeight,
        }
        console.log("🔄 Updated element:", updatedElement)
        return updatedElement
      }
      return el
    })

    console.log("📦 Updated elements array length:", updatedElements.length)
    setCanvasElements(updatedElements)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedElement && !editingElement && setCanvasElements) {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        const newX = e.clientX - rect.left - dragOffset.x
        const newY = e.clientY - rect.top - dragOffset.y

        setCanvasElements(
          safeCanvasElements.map((el) =>
            el.id === draggedElement
              ? {
                  ...el,
                  x: Math.max(0, Math.min((canvasSize?.width || 360) - (el.width || 50), newX)),
                  y: Math.max(0, Math.min((canvasSize?.height || 240) - (el.height || 50), newY)),
                }
              : el,
          ),
        )
      }
    }
  }

  const handleMouseUp = () => {
    if (draggedElement) {
      setDraggedElement(null)
    }
  }

  const deleteElement = (elementId: string) => {
    if (!setCanvasElements || !setSelectedElement) return

    setCanvasElements(safeCanvasElements.filter((el) => el.id !== elementId))
    if (selectedElement === elementId) {
      setSelectedElement(null)
    }
  }

  const duplicateElement = (elementId: string) => {
    if (!setCanvasElements) return

    const element = safeCanvasElements.find((el) => el.id === elementId)
    if (element) {
      const newElement = {
        ...element,
        id: `${element.type}-${Date.now()}`,
        x: (element.x || 0) + 20,
        y: (element.y || 0) + 20,
      }
      setCanvasElements([...safeCanvasElements, newElement])
    }
  }

  const renderElement = (element: any) => {
    if (!element || !element.id) {
      console.warn("⚠️ Invalid element:", element)
      return null
    }

    const isSelected = selectedElement === element.id
    const isEditing = editingElement === element.id
    const transform = `rotate(${element.rotation || 0}deg)`

    // 요소 렌더링 정보 로깅
    if (isSelected) {
      console.log("🎯 Rendering selected element:", {
        id: element.id,
        type: element.type,
        width: element.width,
        height: element.height,
        x: element.x,
        y: element.y,
        visible: element.visible,
        fontFamily: element.fontFamily,
      })
    }

    const baseStyle = {
      position: "absolute" as const,
      left: element.x || 0,
      top: element.y || 0,
      transform,
      opacity: element.opacity || 1,
      cursor: isEditing ? "text" : "move",
      border: isSelected ? "2px solid #3b82f6" : "2px solid transparent",
      borderRadius: "4px",
      zIndex: element.zIndex || 0,
      display: element.visible === false ? "none" : "block",
    }

    switch (element.type) {
      case "text":
        const fontFamily = FONT_FAMILIES[element.fontFamily as keyof typeof FONT_FAMILIES] || FONT_FAMILIES.system

        if (isEditing) {
          return (
            <TextEditor
              key={element.id}
              value={editingText}
              onChange={updateText}
              onBlur={handleTextEditComplete}
              style={{
                ...baseStyle,
                fontSize: element.fontSize || 24,
                fontWeight: element.fontWeight || "normal",
                fontFamily,
                color: element.color || "#000000",
                backgroundColor:
                  element.backgroundColor === "transparent" ? "transparent" : element.backgroundColor || "transparent",
                padding: element.padding || 8,
                borderRadius: element.borderRadius || 4,
              }}
            />
          )
        }

        return (
          <div
            key={element.id}
            style={{
              ...baseStyle,
              fontSize: element.fontSize || 24,
              fontWeight: element.fontWeight || "normal",
              fontFamily,
              color: element.color || "#000000",
              backgroundColor:
                element.backgroundColor === "transparent" ? "transparent" : element.backgroundColor || "transparent",
              padding: element.padding || 8,
              borderRadius: element.borderRadius || 4,
              whiteSpace: "nowrap",
            }}
            onMouseDown={(e) => handleMouseDown(e, element.id)}
            onDoubleClick={() => handleDoubleClick(element.id)}
          >
            {element.content || ""}
          </div>
        )

      case "image":
        return (
          <div key={element.id}>
            <img
              src={element.src || "/placeholder.svg"}
              alt="Canvas element"
              style={{
                ...baseStyle,
                width: element.width || 200,
                height: element.height || 150,
                objectFit: "cover",
                borderRadius: `${element.customBorderRadius || 0}px`,
              }}
              onMouseDown={(e) => handleMouseDown(e, element.id)}
              draggable={false}
            />
            {isSelected && (
              <ResizeHandles
                elementId={element.id}
                x={element.x || 0}
                y={element.y || 0}
                width={element.width || 200}
                height={element.height || 150}
                rotation={element.rotation || 0}
                onResize={handleResize}
              />
            )}
          </div>
        )

      case "shape":
        const shapeWidth = element.width || 100
        const shapeHeight = element.height || 100

        return (
          <div key={element.id}>
            <div
              style={{
                ...baseStyle,
                backgroundColor: "transparent",
                border: "none",
                width: shapeWidth,
                height: shapeHeight,
              }}
              onMouseDown={(e) => handleMouseDown(e, element.id)}
            >
              <ShapeRenderer
                shapeType={element.shapeType || "rectangle"}
                width={shapeWidth}
                height={shapeHeight}
                backgroundColor={element.backgroundColor || "#3b82f6"}
                borderColor={element.borderColor || "#000000"}
                borderWidth={element.borderWidth || 0}
                customBorderRadius={element.customBorderRadius || 0}
                fillEnabled={element.fillEnabled !== false}
              />
            </div>
            {isSelected && (
              <ResizeHandles
                elementId={element.id}
                x={element.x || 0}
                y={element.y || 0}
                width={shapeWidth}
                height={shapeHeight}
                rotation={element.rotation || 0}
                onResize={handleResize}
              />
            )}
          </div>
        )

      default:
        console.warn("⚠️ Unknown element type:", element.type)
        return null
    }
  }

  // 렌더링 전 요소 배열 상태 로깅
  console.log("📊 Canvas elements count:", safeCanvasElements.length)
  if (selectedElement) {
    const selected = safeCanvasElements.find((el) => el.id === selectedElement)
    console.log("🎯 Selected element:", selected)
  }

  return (
    <div className="relative">
      <div
        id="canvas"
        ref={canvasRef}
        className="relative bg-white border-2 border-gray-300 rounded-lg shadow-lg overflow-hidden"
        style={{ width: canvasSize?.width || 360, height: canvasSize?.height || 240 }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={(e) => {
          if (e.target === canvasRef.current && !editingElement && setSelectedElement) {
            setSelectedElement(null)
          }
        }}
      >
        {safeCanvasElements.map(renderElement)}

        {selectedElement && !editingElement && (
          <div className="absolute top-4 right-4 flex space-x-2 bg-white rounded-lg shadow-lg p-2">
            <Button size="sm" variant="outline" onClick={() => duplicateElement(selectedElement)}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => deleteElement(selectedElement)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="mt-4 text-center text-sm text-gray-500">
        {canvasSize?.width || 360} × {canvasSize?.height || 240}px 캔버스 • 텍스트 더블클릭으로 편집 • 드래그로 이동 •
        모서리 드래그로 크기 조절
      </div>

      {/* 디버깅 정보 표시 */}
      <div className="mt-2 text-xs text-gray-400 text-center">
        요소 개수: {safeCanvasElements.length} | 선택된 요소: {selectedElement || "없음"}
      </div>
    </div>
  )
}
