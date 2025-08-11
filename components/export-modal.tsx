"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Download, Copy, Check } from "lucide-react"
import { ImageIcon } from "lucide-react"
import { useCanvasExport } from "@/hooks/use-canvas-export"

interface ExportModalProps {
  canvasElements: any[]
  canvasSize: { width: number; height: number }
  onClose: () => void
}

export function ExportModal({ canvasElements, canvasSize, onClose }: ExportModalProps) {
  const [copied, setCopied] = useState(false)
  const [exportFormat, setExportFormat] = useState("html")
  const [isExporting, setIsExporting] = useState(false)
  const [imageQuality, setImageQuality] = useState(90)
  const [pngCompressionLevel, setPngCompressionLevel] = useState(6) // PNG 압축 레벨 (0-9)
  const { exportAsImage, exportAsJPEG } = useCanvasExport()
  const [lastExportSize, setLastExportSize] = useState<{ format: string; size: number; quality?: number } | null>(null)

  const handleImageExport = async (format: "png" | "jpeg") => {
    setIsExporting(true)
    try {
      const canvasElement = document.getElementById("canvas")
      if (!canvasElement) {
        throw new Error("캔버스 요소를 찾을 수 없습니다.")
      }

      console.log(`🎨 Starting ${format.toUpperCase()} export`)
      if (format === "jpeg") {
        console.log(`🎛️ JPEG Quality: ${imageQuality}%`)
      } else {
        console.log(`🗜️ PNG Compression Level: ${pngCompressionLevel}`)
      }

      const filename = `banner-${Date.now()}`

      if (format === "png") {
        await exportAsImage(canvasElement, filename, canvasElements, canvasSize, pngCompressionLevel)
        setLastExportSize({ format: "PNG", size: 0, quality: pngCompressionLevel })
      } else {
        await exportAsJPEG(canvasElement, filename, imageQuality / 100, canvasElements, canvasSize)
        setLastExportSize({ format: "JPEG", size: 0, quality: imageQuality })
      }

      console.log(`✅ ${format.toUpperCase()} 내보내기 완료`)
    } catch (error) {
      console.error("❌ 이미지 내보내기 실패:", error)
      alert(`이미지 내보내기에 실패했습니다: ${error.message}`)
    } finally {
      setIsExporting(false)
    }
  }

  // 긴 이미지 src를 축약하는 함수
  const truncateImageSrc = (src: string, maxLength = 100) => {
    if (src.length <= maxLength) return src
    const start = src.substring(0, 50)
    const end = src.substring(src.length - 30)
    return `${start}...${end}`
  }

  const generateHTML = () => {
    const elementsHTML = canvasElements
      .map((element) => {
        const style = `
        position: absolute;
        left: ${element.x}px;
        top: ${element.y}px;
        transform: rotate(${element.rotation || 0}deg);
        opacity: ${element.opacity || 1};
      `

        switch (element.type) {
          case "text":
            const fontFamily = getFontFamily(element.fontFamily)
            return `<div style="${style} font-size: ${element.fontSize}px; font-weight: ${element.fontWeight}; font-family: ${fontFamily}; color: ${element.color}; background-color: ${element.backgroundColor}; padding: ${element.padding}px; border-radius: ${element.borderRadius}px; white-space: nowrap;">${element.content}</div>`

          case "image":
            const truncatedSrc = truncateImageSrc(element.src)
            return `<img src="${truncatedSrc}" style="${style} width: ${element.width}px; height: ${element.height}px; object-fit: cover; border-radius: ${element.customBorderRadius || 0}px;" alt="Banner element" />`

          case "shape":
            if (element.shapeType === "triangle") {
              return `<div style="${style} width: 0; height: 0; border-left: ${element.width / 2}px solid transparent; border-right: ${element.width / 2}px solid transparent; border-bottom: ${element.height}px solid ${element.backgroundColor}; background-color: transparent;"></div>`
            } else if (element.shapeType === "diamond") {
              return `<div style="${style} width: ${element.width}px; height: ${element.height}px; background-color: ${element.backgroundColor}; transform: rotate(45deg); border-radius: ${element.customBorderRadius || 0}px;"></div>`
            } else if (element.shapeType === "star") {
              return `<svg width="${element.width}" height="${element.height}" style="${style}" viewBox="0 0 100 100"><polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill="${element.backgroundColor}"/></svg>`
            } else if (element.shapeType === "hexagon") {
              return `<svg width="${element.width}" height="${element.height}" style="${style}" viewBox="0 0 100 100"><polygon points="50,5 85,25 85,75 50,95 15,75 15,25" fill="${element.backgroundColor}"/></svg>`
            } else if (element.shapeType === "arrow") {
              return `<svg width="${element.width}" height="${element.height}" style="${style}" viewBox="0 0 100 100"><polygon points="10,25 10,75 60,75 60,90 90,50 60,10 60,25" fill="${element.backgroundColor}"/></svg>`
            } else {
              return `<div style="${style} width: ${element.width}px; height: ${element.height}px; background-color: ${element.backgroundColor}; border-radius: ${element.shapeType === "circle" ? "50%" : `${element.customBorderRadius || 4}px`};"></div>`
            }

          default:
            return ""
        }
      })
      .join("\n    ")

    return `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Banner</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
    <style>
        body {
            margin: 0;
            padding: 20px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .banner-container {
            position: relative;
            width: ${canvasSize.width}px;
            height: ${canvasSize.height}px;
            margin: 0 auto;
            background-color: ${document.getElementById("canvas")?.style.backgroundColor || "#ffffff"};
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            overflow: hidden;
        }
    </style>
</head>
<body>
    <div class="banner-container">
        ${elementsHTML}
    </div>
</body>
</html>`
  }

  const getFontFamily = (fontFamily: string) => {
    const fontFamilies = {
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
    return fontFamilies[fontFamily as keyof typeof fontFamilies] || fontFamilies.system
  }

  const generateCSS = () => {
    return `.banner-container {
  position: relative;
  width: ${canvasSize.width}px;
  height: ${canvasSize.height}px;
  background-color: ${document.getElementById("canvas")?.style.backgroundColor || "#ffffff"};
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

${canvasElements
  .map((element, index) => {
    const baseCSS = `
.banner-element-${index + 1} {
  position: absolute;
  left: ${element.x}px;
  top: ${element.y}px;
  transform: rotate(${element.rotation || 0}deg);
  opacity: ${element.opacity || 1};`

    switch (element.type) {
      case "text":
        const fontFamily = getFontFamily(element.fontFamily)
        return `${baseCSS}
  font-size: ${element.fontSize}px;
  font-weight: ${element.fontWeight};
  font-family: ${fontFamily};
  color: ${element.color};
  background-color: ${element.backgroundColor};
  padding: ${element.padding}px;
  border-radius: ${element.borderRadius}px;
  white-space: nowrap;
}`

      case "image":
        return `${baseCSS}
  width: ${element.width}px;
  height: ${element.height}px;
  object-fit: cover;
  border-radius: ${element.customBorderRadius || 0}px;
}`

      case "shape":
        if (element.shapeType === "triangle") {
          return `${baseCSS}
  width: 0;
  height: 0;
  border-left: ${element.width / 2}px solid transparent;
  border-right: ${element.width / 2}px solid transparent;
  border-bottom: ${element.height}px solid ${element.backgroundColor};
  background-color: transparent;
}`
        } else if (element.shapeType === "diamond") {
          return `${baseCSS}
  width: ${element.width}px;
  height: ${element.height}px;
  background-color: ${element.backgroundColor};
  transform: rotate(45deg);
  border-radius: ${element.customBorderRadius || 0}px;
}`
        } else {
          return `${baseCSS}
  width: ${element.width}px;
  height: ${element.height}px;
  background-color: ${element.backgroundColor};
  border-radius: ${element.shapeType === "circle" ? "50%" : `${element.customBorderRadius || 4}px`};
}`
        }

      default:
        return ""
    }
  })
  .join("\n\n")}`
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const getEstimatedFileSize = (format: "png" | "jpeg") => {
    const elementCount = canvasElements.length
    const baseSize = (canvasSize.width * canvasSize.height) / 1024

    if (format === "jpeg") {
      const qualityFactor = imageQuality / 100
      return Math.round(baseSize * qualityFactor * 0.5 * (1 + elementCount * 0.1))
    } else {
      // PNG 압축 레벨에 따른 크기 조정
      const compressionFactor = (10 - pngCompressionLevel) / 10 // 높은 압축 = 작은 크기
      return Math.round(baseSize * 0.8 * compressionFactor * (1 + elementCount * 0.2))
    }
  }

  const htmlContent = generateHTML()
  const cssContent = generateCSS()

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-[90vw] w-full max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>배너 내보내기</DialogTitle>
          <DialogDescription>배너를 HTML, CSS 또는 이미지 파일로 내보낼 수 있습니다.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs value={exportFormat} onValueChange={setExportFormat} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
              <TabsTrigger value="html" className="flex-1">
                HTML
              </TabsTrigger>
              <TabsTrigger value="css" className="flex-1">
                CSS
              </TabsTrigger>
              <TabsTrigger value="image" className="flex-1">
                이미지
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden mt-4">
              <TabsContent value="html" className="h-full flex flex-col space-y-4 m-0">
                <div className="flex-1 flex flex-col space-y-2 min-h-0">
                  <Label>HTML 코드</Label>
                  <div className="relative flex-1 min-h-0">
                    <pre className="bg-gray-100 p-4 rounded-lg text-sm h-full overflow-auto resize-none border">
                      <code className="whitespace-pre-wrap break-all">{htmlContent}</code>
                    </pre>
                    <Button size="sm" className="absolute top-2 right-2" onClick={() => copyToClipboard(htmlContent)}>
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="flex space-x-2 flex-shrink-0">
                  <Button onClick={() => downloadFile(htmlContent, "banner.html", "text/html")}>
                    <Download className="w-4 h-4 mr-2" />
                    HTML 다운로드
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="css" className="h-full flex flex-col space-y-4 m-0">
                <div className="flex-1 flex flex-col space-y-2 min-h-0">
                  <Label>CSS 코드</Label>
                  <div className="relative flex-1 min-h-0">
                    <pre className="bg-gray-100 p-4 rounded-lg text-sm h-full overflow-auto resize-none border">
                      <code className="whitespace-pre-wrap break-all">{cssContent}</code>
                    </pre>
                    <Button size="sm" className="absolute top-2 right-2" onClick={() => copyToClipboard(cssContent)}>
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="flex space-x-2 flex-shrink-0">
                  <Button onClick={() => downloadFile(cssContent, "banner.css", "text/css")}>
                    <Download className="w-4 h-4 mr-2" />
                    CSS 다운로드
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="image" className="h-full flex flex-col space-y-6 m-0">
                <div className="flex-1 overflow-auto">
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-4">
                        현재 캔버스를 이미지 파일로 내보냅니다.
                        <br />
                        크기: {canvasSize.width} × {canvasSize.height}px
                      </p>
                    </div>

                    {/* PNG 압축 레벨 설정 */}
                    <div className="space-y-3 p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">PNG 압축 레벨</Label>
                        <span className="text-sm text-gray-500">레벨 {pngCompressionLevel}</span>
                      </div>
                      <Slider
                        value={[pngCompressionLevel]}
                        onValueChange={([value]) => setPngCompressionLevel(value)}
                        min={0}
                        max={9}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>빠른 압축 (큰 용량)</span>
                        <span>예상: ~{getEstimatedFileSize("png")}KB</span>
                        <span>최대 압축 (작은 용량)</span>
                      </div>
                      <div className="text-xs text-center text-gray-600">
                        💡 압축 레벨 0과 9로 테스트해보면 파일 크기 차이를 확인할 수 있습니다
                      </div>
                    </div>

                    {/* JPEG 품질 설정 */}
                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">JPEG 품질</Label>
                        <span className="text-sm text-gray-500">{imageQuality}%</span>
                      </div>
                      <Slider
                        value={[imageQuality]}
                        onValueChange={([value]) => setImageQuality(value)}
                        min={10}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>낮은 품질 (작은 용량)</span>
                        <span>예상: ~{getEstimatedFileSize("jpeg")}KB</span>
                        <span>높은 품질 (큰 용량)</span>
                      </div>
                      <div className="text-xs text-center text-gray-600">
                        💡 품질을 10%와 90%로 테스트해보면 파일 크기 차이를 확인할 수 있습니다
                      </div>
                    </div>

                    {lastExportSize && (
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-green-800">마지막 내보내기</span>
                          <span className="text-sm text-green-600">
                            {lastExportSize.format}
                            {lastExportSize.quality && (
                              <span className="ml-1">
                                (
                                {lastExportSize.format === "PNG"
                                  ? `압축 ${lastExportSize.quality}`
                                  : `${lastExportSize.quality}%`}
                                )
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-green-700 mt-1">
                          다운로드된 파일의 속성을 확인하여 실제 크기를 비교해보세요
                        </p>
                      </div>
                    )}

                    <div className="text-xs text-gray-500 text-center space-y-1">
                      <p>
                        💡 <strong>PNG</strong>: 투명 배경, 무손실, 압축 레벨 조정 가능
                      </p>
                      <p>
                        💡 <strong>JPEG</strong>: 흰색 배경, 손실 압축, 품질 조정 가능
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2 justify-center flex-shrink-0">
                  <Button onClick={() => handleImageExport("png")} disabled={isExporting} className="flex-1">
                    <ImageIcon className="w-4 h-4 mr-2" />
                    {isExporting ? "내보내는 중..." : `PNG 다운로드 (압축 ${pngCompressionLevel})`}
                  </Button>
                  <Button
                    onClick={() => handleImageExport("jpeg")}
                    disabled={isExporting}
                    variant="outline"
                    className="flex-1"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    {isExporting ? "내보내는 중..." : `JPEG 다운로드 (${imageQuality}%)`}
                  </Button>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
