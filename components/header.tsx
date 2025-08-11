"use client"

import { Button } from "@/components/ui/button"
import { Download, Save, Undo, Redo, Upload } from "lucide-react"

interface HeaderProps {
  onExport: () => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  onSave: () => void
  onLoad: () => void
}

export function Header({ onExport, onUndo, onRedo, canUndo, canRedo, onSave, onLoad }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-gray-900">배너 에디터</h1>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={onUndo} disabled={!canUndo}>
            <Undo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onRedo} disabled={!canRedo}>
            <Redo className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <Button variant="outline" size="sm" onClick={onSave}>
          <Save className="w-4 h-4 mr-2" />
          저장
        </Button>
        <Button variant="outline" size="sm" onClick={onLoad}>
          <Upload className="w-4 h-4 mr-2" />
          불러오기
        </Button>
        <Button onClick={onExport} size="sm">
          <Download className="w-4 h-4 mr-2" />
          내보내기
        </Button>
      </div>
    </header>
  )
}
