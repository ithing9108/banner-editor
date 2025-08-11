"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings } from "lucide-react"

interface CanvasSettingsProps {
  width: number
  height: number
  onSizeChange: (width: number, height: number) => void
}

const PRESET_SIZES = [
  { name: "모바일 배너 (360x240)", width: 360, height: 240 },
  { name: "모바일 정사각형 (360x360)", width: 360, height: 360 },
  { name: "모바일 와이드 (320x164)", width: 320, height: 164 },
  { name: "소셜미디어 포스트", width: 1080, height: 1080 },
  { name: "페이스북 커버", width: 1200, height: 630 },
  { name: "인스타그램 스토리", width: 1080, height: 1920 },
  { name: "유튜브 썸네일", width: 1280, height: 720 },
  { name: "웹 배너", width: 800, height: 600 },
  { name: "모바일 배너", width: 375, height: 667 },
]

export function CanvasSettings({ width, height, onSizeChange }: CanvasSettingsProps) {
  const handlePresetChange = (preset: string) => {
    const selected = PRESET_SIZES.find((p) => p.name === preset)
    if (selected) {
      onSizeChange(selected.width, selected.height)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Settings className="w-4 h-4" />
        <h3 className="font-medium text-gray-900">캔버스 설정</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label>프리셋 크기</Label>
          <Select onValueChange={handlePresetChange}>
            <SelectTrigger>
              <SelectValue placeholder="크기 선택" />
            </SelectTrigger>
            <SelectContent>
              {PRESET_SIZES.map((preset) => (
                <SelectItem key={preset.name} value={preset.name}>
                  {preset.name} ({preset.width} × {preset.height})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label>너비</Label>
            <Input
              type="number"
              value={width}
              onChange={(e) => onSizeChange(Number(e.target.value), height)}
              min={100}
              max={2000}
            />
          </div>
          <div className="space-y-1">
            <Label>높이</Label>
            <Input
              type="number"
              value={height}
              onChange={(e) => onSizeChange(width, Number(e.target.value))}
              min={100}
              max={2000}
            />
          </div>
        </div>

        <div className="text-xs text-gray-500 text-center">
          현재: {width} × {height}px
        </div>
      </div>
    </div>
  )
}
