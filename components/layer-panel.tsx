"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Eye, EyeOff, Layers, Type, Square, Circle, Triangle, Diamond, Star, Hexagon, ArrowRight } from "lucide-react"
import { ImageIcon } from "lucide-react"

interface LayerPanelProps {
  elements: any[]
  selectedElement: string | null
  onSelectElement: (id: string) => void
  onToggleVisibility: (id: string) => void
  onDeleteElement: (id: string) => void
}

export function LayerPanel({
  elements,
  selectedElement,
  onSelectElement,
  onToggleVisibility,
  onDeleteElement,
}: LayerPanelProps) {
  const sortedElements = [...elements].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))

  const getElementIcon = (element: any) => {
    switch (element.type) {
      case "text":
        return <Type className="w-4 h-4" />
      case "image":
        return <ImageIcon className="w-4 h-4" />
      case "shape":
        switch (element.shapeType) {
          case "circle":
            return <Circle className="w-4 h-4" />
          case "triangle":
            return <Triangle className="w-4 h-4" />
          case "diamond":
            return <Diamond className="w-4 h-4" />
          case "star":
            return <Star className="w-4 h-4" />
          case "hexagon":
            return <Hexagon className="w-4 h-4" />
          case "arrow":
            return <ArrowRight className="w-4 h-4" />
          default:
            return <Square className="w-4 h-4" />
        }
      default:
        return <Layers className="w-4 h-4" />
    }
  }

  const getElementName = (element: any) => {
    switch (element.type) {
      case "text":
        return element.content.length > 15 ? `${element.content.substring(0, 15)}...` : element.content
      case "image":
        return "이미지"
      case "shape":
        switch (element.shapeType) {
          case "circle":
            return "원형"
          case "triangle":
            return "삼각형"
          case "diamond":
            return "다이아몬드"
          case "star":
            return "별"
          case "hexagon":
            return "육각형"
          case "arrow":
            return "화살표"
          default:
            return "사각형"
        }
      default:
        return "요소"
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Layers className="w-4 h-4" />
        <h3 className="font-medium text-gray-900">레이어</h3>
      </div>

      <ScrollArea className="h-64">
        <div className="space-y-1">
          {sortedElements.map((element) => (
            <div
              key={element.id}
              className={`flex items-center space-x-2 p-2 rounded cursor-pointer hover:bg-gray-50 ${
                selectedElement === element.id ? "bg-blue-50 border border-blue-200" : ""
              }`}
              onClick={() => onSelectElement(element.id)}
            >
              <div className="flex items-center space-x-2 flex-1">
                {getElementIcon(element)}
                <span className="text-sm truncate">{getElementName(element)}</span>
              </div>

              <div className="flex items-center space-x-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleVisibility(element.id)
                  }}
                >
                  {element.visible !== false ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>
          ))}

          {elements.length === 0 && <div className="text-center py-8 text-gray-500 text-sm">레이어가 없습니다</div>}
        </div>
      </ScrollArea>
    </div>
  )
}
