"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Type, Square, Circle, Upload, Triangle, Diamond, Star, Hexagon, ArrowRight } from "lucide-react"
import { CanvasSettings } from "@/components/canvas-settings"
import { LayerPanel } from "@/components/layer-panel"
import { LayerControls } from "@/components/layer-controls"

interface SidebarProps {
  selectedElement: string | null
  canvasElements: any[]
  setCanvasElements: (elements: any[]) => void
  canvasSize: { width: number; height: number }
  onCanvasSizeChange: (size: { width: number; height: number }) => void
  onBringToFront: () => void
  onSendToBack: () => void
  onBringForward: () => void
  onSendBackward: () => void
  onSelectElement: (id: string) => void
}

// 폰트 목록 정의
const FONT_OPTIONS = [
  { name: "기본 폰트", value: "system", family: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
  {
    name: "Nock Sans",
    value: "nock",
    family: "'Nock Sans', sans-serif",
    url: "https://d1uew7hepkc3d0.cloudfront.net/frontend/resource/font/NockSansVF.woff2",
  },
  {
    name: "Inter",
    value: "inter",
    family: "'Inter', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap",
  },
  {
    name: "Pretendard",
    value: "pretendard",
    family: "'Pretendard', sans-serif",
    url: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css",
  },
  {
    name: "Noto Sans KR",
    value: "noto",
    family: "'Noto Sans KR', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap",
  },
  {
    name: "Spoqa Han Sans Neo",
    value: "spoqa",
    family: "'Spoqa Han Sans Neo', sans-serif",
    url: "https://cdn.jsdelivr.net/gh/spoqa/spoqa-han-sans@latest/css/SpoqaHanSansNeo.css",
  },
  {
    name: "IBM Plex Sans KR",
    value: "ibm",
    family: "'IBM Plex Sans KR', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@300;400;500;600;700&display=swap",
  },
  {
    name: "Montserrat",
    value: "montserrat",
    family: "'Montserrat', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap",
  },
  {
    name: "Open Sans",
    value: "opensans",
    family: "'Open Sans', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap",
  },
  {
    name: "Roboto",
    value: "roboto",
    family: "'Roboto', sans-serif",
    url: "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap",
  },
]

export function Sidebar({
  selectedElement,
  canvasElements = [], // Default to empty array
  setCanvasElements,
  canvasSize,
  onCanvasSizeChange,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  onSelectElement,
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState("elements")
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set(["system"]))

  // Safety check for canvasElements
  const safeCanvasElements = Array.isArray(canvasElements) ? canvasElements : []

  // 폰트 로드 함수
  const loadFont = useCallback(
    async (fontOption: (typeof FONT_OPTIONS)[0]) => {
      if (loadedFonts.has(fontOption.value) || fontOption.value === "system") {
        return true
      }

      try {
        if (fontOption.url) {
          // CSS 링크 또는 웹폰트 로드
          if (
            fontOption.url.endsWith(".css") ||
            fontOption.url.includes("googleapis.com") ||
            fontOption.url.includes("jsdelivr.net")
          ) {
            // CSS 파일 로드
            const link = document.createElement("link")
            link.rel = "stylesheet"
            link.href = fontOption.url
            document.head.appendChild(link)

            // 폰트 로드 대기
            await new Promise((resolve) => {
              link.onload = resolve
              setTimeout(resolve, 2000) // 2초 타임아웃
            })
          } else if (fontOption.url.endsWith(".woff2") || fontOption.url.endsWith(".woff")) {
            // 웹폰트 파일 직접 로드
            const fontFace = new FontFace(fontOption.name, `url(${fontOption.url})`)
            await fontFace.load()
            document.fonts.add(fontFace)
          }
        }

        setLoadedFonts((prev) => new Set([...prev, fontOption.value]))
        console.log(`✅ Font loaded: ${fontOption.name}`)
        return true
      } catch (error) {
        console.error(`❌ Failed to load font: ${fontOption.name}`, error)
        return false
      }
    },
    [loadedFonts],
  )

  // 컴포넌트 마운트 시 기본 폰트들 미리 로드
  useEffect(() => {
    const preloadFonts = async () => {
      // 자주 사용되는 폰트들 미리 로드
      const popularFonts = FONT_OPTIONS.filter((font) => ["inter", "pretendard", "noto"].includes(font.value))

      for (const font of popularFonts) {
        await loadFont(font)
      }
    }

    preloadFonts()
  }, [loadFont])

  const addTextElement = () => {
    const maxZIndex = Math.max(...safeCanvasElements.map((el) => el.zIndex || 0), 0)
    const newElement = {
      id: `text-${Date.now()}`,
      type: "text",
      content: "텍스트를 입력하세요",
      x: 100,
      y: 100,
      fontSize: 24,
      fontWeight: "normal",
      fontFamily: "nock", // 기본 폰트를 nock으로 변경
      color: "#000000",
      backgroundColor: "transparent",
      padding: 8,
      borderRadius: 4,
      rotation: 0,
      zIndex: maxZIndex + 1,
      visible: true,
    }
    setCanvasElements([...safeCanvasElements, newElement])
  }

  // 이미지 최적화 함수
  const optimizeImage = useCallback((file: File): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      img.onload = () => {
        // 최대 크기 제한 (1920x1080)
        const maxWidth = 1920
        const maxHeight = 1080
        let { width, height } = img

        // 비율 유지하면서 크기 조정
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width *= ratio
          height *= ratio
        }

        canvas.width = width
        canvas.height = height

        // 이미지 그리기
        ctx?.drawImage(img, 0, 0, width, height)

        // 압축된 이미지 데이터 반환 (JPEG, 80% 품질)
        const optimizedDataUrl = canvas.toDataURL("image/jpeg", 0.8)
        resolve(optimizedDataUrl)
      }

      img.src = URL.createObjectURL(file)
    })
  }, [])

  const addImageElement = useCallback(() => {
    const maxZIndex = Math.max(...safeCanvasElements.map((el) => el.zIndex || 0), 0)
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          // 파일 크기 체크 (10MB 제한)
          if (file.size > 10 * 1024 * 1024) {
            alert("파일 크기가 너무 큽니다. 10MB 이하의 이미지를 선택해주세요.")
            return
          }

          // 이미지 최적화
          const optimizedSrc = await optimizeImage(file)

          const newElement = {
            id: `image-${Date.now()}`,
            type: "image",
            src: optimizedSrc,
            x: 50,
            y: 50,
            width: 200,
            height: 150,
            rotation: 0,
            opacity: 1,
            zIndex: maxZIndex + 1,
            visible: true,
          }
          setCanvasElements([...safeCanvasElements, newElement])
        } catch (error) {
          console.error("이미지 처리 실패:", error)
          alert("이미지 처리에 실패했습니다. 다른 이미지를 시도해주세요.")
        }
      }
    }
    input.click()
  }, [safeCanvasElements, setCanvasElements, optimizeImage])

  const addShapeElement = (
    shapeType: "rectangle" | "circle" | "triangle" | "diamond" | "star" | "hexagon" | "arrow",
  ) => {
    const maxZIndex = Math.max(...safeCanvasElements.map((el) => el.zIndex || 0), 0)
    const newElement = {
      id: `${shapeType}-${Date.now()}`,
      type: "shape",
      shapeType,
      x: 100,
      y: 100,
      width: 100,
      height: 100,
      backgroundColor: "#3b82f6",
      borderColor: "#000000",
      borderWidth: 0,
      fillEnabled: true,
      customBorderRadius: shapeType === "rectangle" ? 4 : 0,
      rotation: 0,
      opacity: 1,
      zIndex: maxZIndex + 1,
      visible: true,
    }
    setCanvasElements([...safeCanvasElements, newElement])
  }

  const selectedElementData = safeCanvasElements.find((el) => el.id === selectedElement)

  const updateElement = async (updates: any) => {
    if (!selectedElement || !setCanvasElements) return

    // 폰트 변경 시 폰트 로드
    if (updates.fontFamily) {
      const fontOption = FONT_OPTIONS.find((f) => f.value === updates.fontFamily)
      if (fontOption) {
        await loadFont(fontOption)
      }
    }

    setCanvasElements(safeCanvasElements.map((el) => (el.id === selectedElement ? { ...el, ...updates } : el)))
  }

  const toggleElementVisibility = (elementId: string) => {
    if (!setCanvasElements) return

    setCanvasElements(
      safeCanvasElements.map((el) =>
        el.id === elementId ? { ...el, visible: el.visible !== false ? false : true } : el,
      ),
    )
  }

  // 선택된 폰트 정보 가져오기
  const getSelectedFontInfo = () => {
    if (!selectedElementData || selectedElementData.type !== "text") return null
    return FONT_OPTIONS.find((f) => f.value === (selectedElementData.fontFamily || "system"))
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="grid w-full grid-cols-4 m-4">
          <TabsTrigger value="elements">요소</TabsTrigger>
          <TabsTrigger value="layers">레이어</TabsTrigger>
          <TabsTrigger value="properties">속성</TabsTrigger>
          <TabsTrigger value="canvas">캔버스</TabsTrigger>
        </TabsList>

        <TabsContent value="elements" className="flex-1 p-4 space-y-4">
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">요소 추가</h3>

            <Button onClick={addTextElement} variant="outline" className="w-full justify-start bg-transparent">
              <Type className="w-4 h-4 mr-2" />
              텍스트 추가
            </Button>

            <Button onClick={addImageElement} variant="outline" className="w-full justify-start bg-transparent">
              <Upload className="w-4 h-4 mr-2" />
              이미지 업로드
            </Button>

            <div className="space-y-2">
              <Label>도형</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => addShapeElement("rectangle")} variant="outline" size="sm">
                  <Square className="w-4 h-4 mr-1" />
                  사각형
                </Button>
                <Button onClick={() => addShapeElement("circle")} variant="outline" size="sm">
                  <Circle className="w-4 h-4 mr-1" />
                  원형
                </Button>
                <Button onClick={() => addShapeElement("triangle")} variant="outline" size="sm">
                  <Triangle className="w-4 h-4 mr-1" />
                  삼각형
                </Button>
                <Button onClick={() => addShapeElement("diamond")} variant="outline" size="sm">
                  <Diamond className="w-4 h-4 mr-1" />
                  다이아몬드
                </Button>
                <Button onClick={() => addShapeElement("star")} variant="outline" size="sm">
                  <Star className="w-4 h-4 mr-1" />별
                </Button>
                <Button onClick={() => addShapeElement("hexagon")} variant="outline" size="sm">
                  <Hexagon className="w-4 h-4 mr-1" />
                  육각형
                </Button>
                <Button onClick={() => addShapeElement("arrow")} variant="outline" size="sm">
                  <ArrowRight className="w-4 h-4 mr-1" />
                  화살표
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">전체 배경 설정</h3>
            <div className="grid grid-cols-6 gap-2">
              {["#ffffff", "#f3f4f6", "#3b82f6", "#ef4444", "#10b981", "#f59e0b"].map((color) => (
                <button
                  key={color}
                  className="w-8 h-8 rounded border-2 border-gray-200"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    const canvasElement = document.getElementById("canvas")
                    if (canvasElement) {
                      canvasElement.style.backgroundColor = color
                    }
                  }}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="layers" className="flex-1 p-4 space-y-4">
          <LayerPanel
            elements={safeCanvasElements}
            selectedElement={selectedElement}
            onSelectElement={onSelectElement}
            onToggleVisibility={toggleElementVisibility}
            onDeleteElement={(id) => {
              if (!setCanvasElements || !onSelectElement) return

              setCanvasElements(safeCanvasElements.filter((el) => el.id !== id))
              if (selectedElement === id) {
                onSelectElement(null)
              }
            }}
          />

          <LayerControls
            selectedElement={selectedElement}
            onBringToFront={onBringToFront}
            onSendToBack={onSendToBack}
            onBringForward={onBringForward}
            onSendBackward={onSendBackward}
          />
        </TabsContent>

        <TabsContent value="canvas" className="flex-1 p-4">
          <CanvasSettings
            width={canvasSize?.width || 800}
            height={canvasSize?.height || 600}
            onSizeChange={(width, height) => {
              if (onCanvasSizeChange) {
                onCanvasSizeChange({ width, height })
              }
            }}
          />
        </TabsContent>

        <TabsContent value="properties" className="flex-1 p-4 space-y-4">
          {selectedElementData ? (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">선택된 요소 편집</h3>

              {selectedElementData.type === "text" && (
                <>
                  <div className="space-y-2">
                    <Label>텍스트</Label>
                    <Input
                      value={selectedElementData.content || ""}
                      onChange={(e) => updateElement({ content: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>폰트</Label>
                    <Select
                      value={selectedElementData.fontFamily || "system"}
                      onValueChange={(value) => updateElement({ fontFamily: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map((font) => (
                          <SelectItem key={font.value} value={font.value}>
                            <div className="flex items-center justify-between w-full">
                              <span>{font.name}</span>
                              {loadedFonts.has(font.value) && <span className="text-xs text-green-600 ml-2">✓</span>}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {getSelectedFontInfo() && (
                      <div className="text-xs text-gray-500">
                        {getSelectedFontInfo()?.name}
                        {!loadedFonts.has(selectedElementData.fontFamily || "system") && (
                          <span className="text-orange-600 ml-1">(로딩 중...)</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>폰트 크기</Label>
                    <Slider
                      value={[selectedElementData.fontSize || 24]}
                      onValueChange={([value]) => updateElement({ fontSize: value })}
                      min={12}
                      max={72}
                      step={1}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.fontSize || 24}px</span>
                  </div>

                  <div className="space-y-2">
                    <Label>폰트 굵기</Label>
                    <Select
                      value={selectedElementData.fontWeight || "normal"}
                      onValueChange={(value) => updateElement({ fontWeight: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="300">얇게 (300)</SelectItem>
                        <SelectItem value="normal">보통 (400)</SelectItem>
                        <SelectItem value="500">중간 (500)</SelectItem>
                        <SelectItem value="600">세미볼드 (600)</SelectItem>
                        <SelectItem value="bold">굵게 (700)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>텍스트 색상</Label>
                    <Input
                      type="color"
                      value={selectedElementData.color || "#000000"}
                      onChange={(e) => updateElement({ color: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>배경 색상</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="color"
                        value={
                          selectedElementData.backgroundColor === "transparent"
                            ? "#ffffff"
                            : selectedElementData.backgroundColor || "#ffffff"
                        }
                        onChange={(e) => updateElement({ backgroundColor: e.target.value })}
                        className="w-12 h-8"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateElement({ backgroundColor: "transparent" })}
                      >
                        투명
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {selectedElementData.type === "image" && (
                <>
                  <div className="space-y-2">
                    <Label>너비</Label>
                    <Slider
                      value={[selectedElementData.width || 200]}
                      onValueChange={([value]) => updateElement({ width: value })}
                      min={50}
                      max={500}
                      step={10}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.width || 200}px</span>
                  </div>

                  <div className="space-y-2">
                    <Label>높이</Label>
                    <Slider
                      value={[selectedElementData.height || 150]}
                      onValueChange={([value]) => updateElement({ height: value })}
                      min={50}
                      max={500}
                      step={10}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.height || 150}px</span>
                  </div>

                  <div className="space-y-2">
                    <Label>모서리 둥글기</Label>
                    <Slider
                      value={[selectedElementData.customBorderRadius || 0]}
                      onValueChange={([value]) => updateElement({ customBorderRadius: value })}
                      min={0}
                      max={50}
                      step={1}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.customBorderRadius || 0}px</span>
                  </div>
                </>
              )}

              {selectedElementData.type === "shape" && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="fillEnabled"
                        checked={selectedElementData.fillEnabled !== false}
                        onCheckedChange={(checked) => updateElement({ fillEnabled: checked })}
                      />
                      <Label htmlFor="fillEnabled">내부 채우기</Label>
                    </div>

                    {selectedElementData.fillEnabled !== false && (
                      <div className="space-y-2">
                        <Label>배경 색상</Label>
                        <Input
                          type="color"
                          value={selectedElementData.backgroundColor || "#3b82f6"}
                          onChange={(e) => updateElement({ backgroundColor: e.target.value })}
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>경계선 두께</Label>
                    <Slider
                      value={[selectedElementData.borderWidth || 0]}
                      onValueChange={([value]) => updateElement({ borderWidth: value })}
                      min={0}
                      max={10}
                      step={1}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.borderWidth || 0}px</span>
                  </div>

                  {(selectedElementData.borderWidth || 0) > 0 && (
                    <div className="space-y-2">
                      <Label>경계선 색상</Label>
                      <Input
                        type="color"
                        value={selectedElementData.borderColor || "#000000"}
                        onChange={(e) => updateElement({ borderColor: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>너비</Label>
                    <Slider
                      value={[selectedElementData.width || 100]}
                      onValueChange={([value]) => updateElement({ width: value })}
                      min={20}
                      max={300}
                      step={5}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.width || 100}px</span>
                  </div>

                  <div className="space-y-2">
                    <Label>높이</Label>
                    <Slider
                      value={[selectedElementData.height || 100]}
                      onValueChange={([value]) => updateElement({ height: value })}
                      min={20}
                      max={300}
                      step={5}
                    />
                    <span className="text-sm text-gray-500">{selectedElementData.height || 100}px</span>
                  </div>

                  {selectedElementData.shapeType === "rectangle" && (
                    <div className="space-y-2">
                      <Label>모서리 둥글기</Label>
                      <Slider
                        value={[selectedElementData.customBorderRadius || 4]}
                        onValueChange={([value]) => updateElement({ customBorderRadius: value })}
                        min={0}
                        max={50}
                        step={1}
                      />
                      <span className="text-sm text-gray-500">{selectedElementData.customBorderRadius || 4}px</span>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-2">
                <Label>회전</Label>
                <Slider
                  value={[selectedElementData.rotation || 0]}
                  onValueChange={([value]) => updateElement({ rotation: value })}
                  min={-180}
                  max={180}
                  step={1}
                />
                <span className="text-sm text-gray-500">{selectedElementData.rotation || 0}°</span>
              </div>

              <div className="space-y-2">
                <Label>투명도</Label>
                <Slider
                  value={[selectedElementData.opacity || 1]}
                  onValueChange={([value]) => updateElement({ opacity: value })}
                  min={0}
                  max={1}
                  step={0.1}
                />
                <span className="text-sm text-gray-500">{Math.round((selectedElementData.opacity || 1) * 100)}%</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-2">요소를 선택하여 편집하세요</p>
              <p className="text-xs text-gray-400">
                키보드 단축키:
                <br />
                Delete: 삭제 | Ctrl+Z: 실행취소
                <br />
                Ctrl+C: 복사 | Ctrl+V: 붙여넣기
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
