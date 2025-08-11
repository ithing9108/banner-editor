"use client"

import type React from "react"

interface ResizeHandlesProps {
  elementId: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  onResize: (elementId: string, newWidth: number, newHeight: number) => void
}

export function ResizeHandles({ elementId, x, y, width, height, rotation, onResize }: ResizeHandlesProps) {
  const handleMouseDown = (e: React.MouseEvent, direction: string) => {
    e.preventDefault()
    e.stopPropagation()

    console.log("🖱️ Resize started:", { elementId, direction, width, height })

    const startX = e.clientX
    const startY = e.clientY
    const startWidth = width
    const startHeight = height

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX
      const deltaY = e.clientY - startY

      let newWidth = startWidth
      let newHeight = startHeight

      switch (direction) {
        case "se": // 우하단
          newWidth = Math.max(20, startWidth + deltaX)
          newHeight = Math.max(20, startHeight + deltaY)
          break
        case "sw": // 좌하단
          newWidth = Math.max(20, startWidth - deltaX)
          newHeight = Math.max(20, startHeight + deltaY)
          break
        case "ne": // 우상단
          newWidth = Math.max(20, startWidth + deltaX)
          newHeight = Math.max(20, startHeight - deltaY)
          break
        case "nw": // 좌상단
          newWidth = Math.max(20, startWidth - deltaX)
          newHeight = Math.max(20, startHeight - deltaY)
          break
        case "e": // 우측
          newWidth = Math.max(20, startWidth + deltaX)
          break
        case "w": // 좌측
          newWidth = Math.max(20, startWidth - deltaX)
          break
        case "n": // 상단
          newHeight = Math.max(20, startHeight - deltaY)
          break
        case "s": // 하단
          newHeight = Math.max(20, startHeight + deltaY)
          break
      }

      console.log("📏 Resize values:", { direction, newWidth, newHeight, deltaX, deltaY })

      // 안전성 검사 추가
      if (onResize && typeof onResize === "function" && newWidth > 0 && newHeight > 0) {
        onResize(elementId, newWidth, newHeight)
      } else {
        console.warn("⚠️ Invalid resize values or missing onResize function")
      }
    }

    const handleMouseUp = () => {
      console.log("🖱️ Resize ended")
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }

  const handleStyle = {
    position: "absolute" as const,
    width: "8px",
    height: "8px",
    backgroundColor: "#3b82f6",
    border: "1px solid #ffffff",
    borderRadius: "2px",
    cursor: "pointer",
    zIndex: 1000,
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x - 4,
        top: y - 4,
        width: width + 8,
        height: height + 8,
        transform: `rotate(${rotation}deg)`,
        pointerEvents: "none",
      }}
    >
      {/* 모서리 핸들 */}
      <div
        style={{ ...handleStyle, left: -4, top: -4, cursor: "nw-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "nw")}
      />
      <div
        style={{ ...handleStyle, right: -4, top: -4, cursor: "ne-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "ne")}
      />
      <div
        style={{ ...handleStyle, left: -4, bottom: -4, cursor: "sw-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "sw")}
      />
      <div
        style={{ ...handleStyle, right: -4, bottom: -4, cursor: "se-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "se")}
      />

      {/* 중간 핸들 */}
      <div
        style={{ ...handleStyle, left: "50%", top: -4, marginLeft: "-4px", cursor: "n-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "n")}
      />
      <div
        style={{
          ...handleStyle,
          left: "50%",
          bottom: -4,
          marginLeft: "-4px",
          cursor: "s-resize",
          pointerEvents: "auto",
        }}
        onMouseDown={(e) => handleMouseDown(e, "s")}
      />
      <div
        style={{ ...handleStyle, left: -4, top: "50%", marginTop: "-4px", cursor: "w-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "w")}
      />
      <div
        style={{ ...handleStyle, right: -4, top: "50%", marginTop: "-4px", cursor: "e-resize", pointerEvents: "auto" }}
        onMouseDown={(e) => handleMouseDown(e, "e")}
      />
    </div>
  )
}
