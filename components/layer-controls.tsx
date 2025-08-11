"use client"

import { Button } from "@/components/ui/button"
import { ChevronUp, ChevronDown, ChevronsUp, ChevronsDown } from "lucide-react"

interface LayerControlsProps {
  selectedElement: string | null
  onBringToFront: () => void
  onSendToBack: () => void
  onBringForward: () => void
  onSendBackward: () => void
}

export function LayerControls({
  selectedElement,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
}: LayerControlsProps) {
  if (!selectedElement) return null

  return (
    <div className="flex space-x-1">
      <Button size="sm" variant="outline" onClick={onBringToFront} title="맨 앞으로">
        <ChevronsUp className="w-4 h-4" />
      </Button>
      <Button size="sm" variant="outline" onClick={onBringForward} title="앞으로">
        <ChevronUp className="w-4 h-4" />
      </Button>
      <Button size="sm" variant="outline" onClick={onSendBackward} title="뒤로">
        <ChevronDown className="w-4 h-4" />
      </Button>
      <Button size="sm" variant="outline" onClick={onSendToBack} title="맨 뒤로">
        <ChevronsDown className="w-4 h-4" />
      </Button>
    </div>
  )
}
