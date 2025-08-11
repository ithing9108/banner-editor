"use client"

import { useCallback } from "react"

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

export function useCanvasExport() {
  // Canvas에 요소를 그리는 함수
  const drawElementToCanvas = async (ctx: CanvasRenderingContext2D, element: any, scale = 2): Promise<void> => {
    console.log("🎨 Drawing element:", element.type, element.id, {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      visible: element.visible,
      fontFamily: element.fontFamily,
    })

    // 숨겨진 요소는 그리지 않음
    if (element.visible === false) {
      console.log("⏭️ Skipping hidden element:", element.id)
      return
    }

    const x = (element.x || 0) * scale
    const y = (element.y || 0) * scale
    const width = (element.width || 100) * scale
    const height = (element.height || 100) * scale

    // 투명도 설정
    ctx.globalAlpha = element.opacity || 1

    // 회전 적용
    if (element.rotation && element.rotation !== 0) {
      ctx.save()
      ctx.translate(x + width / 2, y + height / 2)
      ctx.rotate((element.rotation * Math.PI) / 180)
      ctx.translate(-width / 2, -height / 2)
    }

    try {
      switch (element.type) {
        case "text":
          await drawText(ctx, element, scale)
          break
        case "image":
          await drawImage(ctx, element, scale)
          break
        case "shape":
          await drawShape(ctx, element, scale)
          break
        default:
          console.warn("Unknown element type:", element.type)
      }
    } catch (error) {
      console.error("Error drawing element:", element.id, error)
    }

    if (element.rotation && element.rotation !== 0) {
      ctx.restore()
    }

    // 투명도 초기화
    ctx.globalAlpha = 1
  }

  // 텍스트 그리기
  const drawText = async (ctx: CanvasRenderingContext2D, element: any, scale: number) => {
    const x = (element.x || 0) * scale
    const y = (element.y || 0) * scale
    const fontSize = (element.fontSize || 24) * scale
    const padding = (element.padding || 8) * scale

    console.log("📝 Drawing text:", element.content, {
      x,
      y,
      fontSize,
      fontFamily: element.fontFamily,
      fontWeight: element.fontWeight,
    })

    // 폰트 설정 (폰트 패밀리 포함)
    const fontFamily = FONT_FAMILIES[element.fontFamily as keyof typeof FONT_FAMILIES] || FONT_FAMILIES.system
    ctx.font = `${element.fontWeight || "normal"} ${fontSize}px ${fontFamily}`
    ctx.textBaseline = "top"

    // 텍스트 크기 측정
    const textMetrics = ctx.measureText(element.content || "")
    const textWidth = textMetrics.width
    const textHeight = fontSize

    // 배경 그리기
    if (element.backgroundColor && element.backgroundColor !== "transparent") {
      ctx.fillStyle = element.backgroundColor
      const borderRadius = (element.borderRadius || 4) * scale
      drawRoundedRect(ctx, x, y, textWidth + padding * 2, textHeight + padding * 2, borderRadius)
      ctx.fill()
    }

    // 텍스트 그리기
    ctx.fillStyle = element.color || "#000000"
    ctx.fillText(element.content || "", x + padding, y + padding)
  }

  // 이미지 그리기
  const drawImage = async (ctx: CanvasRenderingContext2D, element: any, scale: number) => {
    return new Promise<void>((resolve) => {
      const img = new Image()
      img.crossOrigin = "anonymous"

      const x = (element.x || 0) * scale
      const y = (element.y || 0) * scale
      const width = (element.width || 200) * scale
      const height = (element.height || 150) * scale

      console.log("🖼️ Drawing image:", { x, y, width, height, src: element.src?.substring(0, 50) + "..." })

      img.onload = () => {
        try {
          // 모서리 둥글기 적용
          if (element.customBorderRadius && element.customBorderRadius > 0) {
            ctx.save()
            const borderRadius = element.customBorderRadius * scale
            drawRoundedRect(ctx, x, y, width, height, borderRadius)
            ctx.clip()
          }

          ctx.drawImage(img, x, y, width, height)

          if (element.customBorderRadius && element.customBorderRadius > 0) {
            ctx.restore()
          }

          console.log("✅ Image drawn successfully")
          resolve()
        } catch (error) {
          console.error("Error drawing image:", error)
          resolve()
        }
      }

      img.onerror = () => {
        console.warn("이미지 로드 실패:", element.src)
        resolve()
      }

      img.src = element.src
    })
  }

  // 도형 그리기
  const drawShape = async (ctx: CanvasRenderingContext2D, element: any, scale: number) => {
    const x = (element.x || 0) * scale
    const y = (element.y || 0) * scale
    const width = (element.width || 100) * scale
    const height = (element.height || 100) * scale

    console.log("🔷 Drawing shape:", element.shapeType, {
      x,
      y,
      width,
      height,
      backgroundColor: element.backgroundColor,
      fillEnabled: element.fillEnabled,
    })

    ctx.beginPath()

    switch (element.shapeType) {
      case "rectangle":
        const borderRadius = (element.customBorderRadius || 4) * scale
        drawRoundedRect(ctx, x, y, width, height, borderRadius)
        break

      case "circle":
        ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2, 0, 2 * Math.PI)
        break

      case "triangle":
        ctx.moveTo(x + width / 2, y)
        ctx.lineTo(x, y + height)
        ctx.lineTo(x + width, y + height)
        ctx.closePath()
        break

      case "diamond":
        ctx.moveTo(x + width / 2, y)
        ctx.lineTo(x + width, y + height / 2)
        ctx.lineTo(x + width / 2, y + height)
        ctx.lineTo(x, y + height / 2)
        ctx.closePath()
        break

      case "star":
        drawStar(ctx, x + width / 2, y + height / 2, Math.min(width, height) / 2, 5)
        break

      case "hexagon":
        drawHexagon(ctx, x + width / 2, y + height / 2, Math.min(width, height) / 2)
        break

      case "arrow":
        drawArrow(ctx, x, y, width, height)
        break

      default:
        // 기본 사각형
        drawRoundedRect(ctx, x, y, width, height, 0)
    }

    // 채우기
    if (element.fillEnabled !== false && element.backgroundColor) {
      ctx.fillStyle = element.backgroundColor
      ctx.fill()
      console.log("✅ Shape filled with:", element.backgroundColor)
    }

    // 테두리
    if (element.borderWidth && element.borderWidth > 0) {
      ctx.strokeStyle = element.borderColor || "#000000"
      ctx.lineWidth = element.borderWidth * scale
      ctx.stroke()
      console.log("✅ Shape border drawn")
    }
  }

  // 둥근 사각형 그리기
  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ) => {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
  }

  // 별 그리기
  const drawStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, points: number) => {
    const outerRadius = radius
    const innerRadius = radius * 0.4

    ctx.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points
      const r = i % 2 === 0 ? outerRadius : innerRadius
      const x = cx + Math.cos(angle - Math.PI / 2) * r
      const y = cy + Math.sin(angle - Math.PI / 2) * r

      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    ctx.closePath()
  }

  // 육각형 그리기
  const drawHexagon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) => {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      const x = cx + Math.cos(angle) * radius
      const y = cy + Math.sin(angle) * radius

      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    ctx.closePath()
  }

  // 화살표 그리기
  const drawArrow = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
    const arrowWidth = width * 0.6
    const arrowHeight = height * 0.5

    ctx.beginPath()
    ctx.moveTo(x, y + (height - arrowHeight) / 2)
    ctx.lineTo(x + arrowWidth, y + (height - arrowHeight) / 2)
    ctx.lineTo(x + arrowWidth, y)
    ctx.lineTo(x + width, y + height / 2)
    ctx.lineTo(x + arrowWidth, y + height)
    ctx.lineTo(x + arrowWidth, y + (height + arrowHeight) / 2)
    ctx.lineTo(x, y + (height + arrowHeight) / 2)
    ctx.closePath()
  }

  const exportAsImage = useCallback(
    async (
      canvasElement: HTMLElement,
      filename = "banner",
      canvasElements: any[] = [],
      canvasSize: { width: number; height: number } = { width: 360, height: 240 },
      compressionLevel = 6,
    ) => {
      try {
        console.log("🎨 Starting Canvas-based PNG export...")
        console.log("📊 Canvas elements:", canvasElements.length)
        console.log("📏 Canvas size:", canvasSize)
        console.log("🗜️ PNG Compression level:", compressionLevel)

        if (!canvasElements || canvasElements.length === 0) {
          console.warn("⚠️ No canvas elements to export")
          alert("내보낼 요소가 없습니다. 먼저 텍스트나 도형을 추가해주세요.")
          return
        }

        const scale = 2

        // 새 캔버스 생성
        const canvas = document.createElement("canvas")
        canvas.width = canvasSize.width * scale
        canvas.height = canvasSize.height * scale
        const ctx = canvas.getContext("2d")

        if (!ctx) {
          throw new Error("Canvas context를 생성할 수 없습니다.")
        }

        // 고해상도 설정
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = "high"

        // 배경색 설정
        const backgroundColor = canvasElement.style.backgroundColor || "#ffffff"
        console.log("🎨 Background color:", backgroundColor)

        if (backgroundColor && backgroundColor !== "transparent") {
          ctx.fillStyle = backgroundColor
          ctx.fillRect(0, 0, canvasSize.width * scale, canvasSize.height * scale)
        }

        // 요소들을 zIndex 순서로 정렬
        const sortedElements = [...canvasElements]
          .filter((el) => el.visible !== false) // 숨겨진 요소 제외
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

        console.log("🔍 Visible elements to render:", sortedElements.length)
        sortedElements.forEach((el, i) => {
          console.log(`  ${i + 1}. ${el.type} (${el.id}) - zIndex: ${el.zIndex || 0}`)
        })

        // 각 요소를 캔버스에 그리기
        for (const element of sortedElements) {
          await drawElementToCanvas(ctx, element, scale)
        }

        console.log("✅ Canvas rendering completed")

        // PNG 다운로드 (압축 레벨은 브라우저에서 직접 제어할 수 없으므로 기본 설정 사용)
        const dataUrl = canvas.toDataURL("image/png")
        const link = document.createElement("a")
        link.download = `${filename}.png`
        link.href = dataUrl
        link.click()

        // 실제 파일 크기 계산
        const base64Data = dataUrl.split(",")[1]
        const actualSize = Math.round((base64Data.length * 3) / 4 / 1024)
        console.log("📊 PNG file size:", actualSize, "KB", `(compression level ${compressionLevel})`)

        console.log("✅ PNG export completed successfully")
      } catch (error) {
        console.error("❌ Canvas-based PNG export failed:", error)
        throw error
      }
    },
    [],
  )

  const exportAsJPEG = useCallback(
    async (
      canvasElement: HTMLElement,
      filename = "banner",
      quality = 0.9,
      canvasElements: any[] = [],
      canvasSize: { width: number; height: number } = { width: 360, height: 240 },
    ) => {
      try {
        console.log("🎨 Starting Canvas-based JPEG export...")
        console.log("📊 Canvas elements:", canvasElements.length)
        console.log("📏 Canvas size:", canvasSize)
        console.log("🎛️ Quality:", quality, `(${Math.round(quality * 100)}%)`)

        if (!canvasElements || canvasElements.length === 0) {
          console.warn("⚠️ No canvas elements to export")
          alert("내보낼 요소가 없습니다. 먼저 텍스트나 도형을 추가해주세요.")
          return
        }

        const scale = 2

        // 새 캔버스 생성
        const canvas = document.createElement("canvas")
        canvas.width = canvasSize.width * scale
        canvas.height = canvasSize.height * scale
        const ctx = canvas.getContext("2d")

        if (!ctx) {
          throw new Error("Canvas context를 생성할 수 없습니다.")
        }

        // 고해상도 설정
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = "high"

        // JPEG는 항상 흰색 배경
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, canvasSize.width * scale, canvasSize.height * scale)

        // 요소들을 zIndex 순서로 정렬
        const sortedElements = [...canvasElements]
          .filter((el) => el.visible !== false)
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))

        console.log("🔍 Visible elements to render:", sortedElements.length)

        // 각 요소를 캔버스에 그리기
        for (const element of sortedElements) {
          await drawElementToCanvas(ctx, element, scale)
        }

        console.log("✅ Canvas rendering completed")

        // JPEG 다운로드 (품질 설정 적용)
        const dataUrl = canvas.toDataURL("image/jpeg", quality)
        const link = document.createElement("a")
        link.download = `${filename}.jpg`
        link.href = dataUrl
        link.click()

        // 실제 파일 크기 계산
        const base64Data = dataUrl.split(",")[1]
        const actualSize = Math.round((base64Data.length * 3) / 4 / 1024)
        console.log("📊 JPEG file size:", actualSize, "KB", `at ${Math.round(quality * 100)}% quality`)

        console.log("✅ JPEG export completed successfully")
      } catch (error) {
        console.error("❌ Canvas-based JPEG export failed:", error)
        throw error
      }
    },
    [],
  )

  return {
    exportAsImage,
    exportAsJPEG,
  }
}
