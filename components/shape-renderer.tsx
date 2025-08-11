"use client"

interface ShapeRendererProps {
  shapeType?: string
  width?: number
  height?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  customBorderRadius?: number
  fillEnabled?: boolean
}

export function ShapeRenderer({
  shapeType = "rectangle",
  width = 100,
  height = 100,
  backgroundColor = "#3b82f6",
  borderColor = "transparent",
  borderWidth = 0,
  customBorderRadius = 0,
  fillEnabled = true,
}: ShapeRendererProps) {
  // 안전성 검사 추가
  const safeWidth = Math.max(1, width)
  const safeHeight = Math.max(1, height)

  const baseStyle = {
    width: `${safeWidth}px`,
    height: `${safeHeight}px`,
    backgroundColor: fillEnabled ? backgroundColor : "transparent",
    borderColor,
    borderWidth: `${borderWidth}px`,
    borderStyle: "solid" as const,
  }

  switch (shapeType) {
    case "rectangle":
      return (
        <div
          style={{
            ...baseStyle,
            borderRadius: `${customBorderRadius}px`,
          }}
        />
      )

    case "circle":
      return (
        <div
          style={{
            ...baseStyle,
            borderRadius: "50%",
          }}
        />
      )

    case "triangle":
      return (
        <div
          style={{
            width: 0,
            height: 0,
            borderLeft: `${safeWidth / 2}px solid transparent`,
            borderRight: `${safeWidth / 2}px solid transparent`,
            borderBottom: `${safeHeight}px solid ${fillEnabled ? backgroundColor : "transparent"}`,
            backgroundColor: "transparent",
            ...(borderWidth > 0 && !fillEnabled
              ? {
                  borderLeft: `${safeWidth / 2}px solid ${borderColor}`,
                  borderRight: `${safeWidth / 2}px solid ${borderColor}`,
                  borderBottom: `${safeHeight}px solid transparent`,
                  borderTop: `${borderWidth}px solid ${borderColor}`,
                }
              : {}),
          }}
        />
      )

    case "diamond":
      return (
        <div
          style={{
            ...baseStyle,
            transform: "rotate(45deg)",
            borderRadius: `${customBorderRadius}px`,
          }}
        />
      )

    case "star":
      return (
        <svg width={safeWidth} height={safeHeight} viewBox="0 0 100 100">
          <polygon
            points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35"
            fill={fillEnabled ? backgroundColor : "transparent"}
            stroke={borderWidth > 0 ? borderColor : "none"}
            strokeWidth={borderWidth}
          />
        </svg>
      )

    case "hexagon":
      return (
        <svg width={safeWidth} height={safeHeight} viewBox="0 0 100 100">
          <polygon
            points="50,5 85,25 85,75 50,95 15,75 15,25"
            fill={fillEnabled ? backgroundColor : "transparent"}
            stroke={borderWidth > 0 ? borderColor : "none"}
            strokeWidth={borderWidth}
          />
        </svg>
      )

    case "arrow":
      return (
        <svg width={safeWidth} height={safeHeight} viewBox="0 0 100 100">
          <polygon
            points="10,25 10,75 60,75 60,90 90,50 60,10 60,25"
            fill={fillEnabled ? backgroundColor : "transparent"}
            stroke={borderWidth > 0 ? borderColor : "none"}
            strokeWidth={borderWidth}
          />
        </svg>
      )

    default:
      return (
        <div
          style={{
            ...baseStyle,
            borderRadius: `${customBorderRadius}px`,
          }}
        />
      )
  }
}
