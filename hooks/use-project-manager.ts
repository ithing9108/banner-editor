"use client"

import { useCallback } from "react"

export interface ProjectData {
  version: string
  canvasSize: { width: number; height: number }
  backgroundColor: string
  elements: any[]
  createdAt: string
  updatedAt: string
}

export function useProjectManager() {
  const saveProject = useCallback((canvasElements: any[], canvasSize: { width: number; height: number }) => {
    const canvasElement = document.getElementById("canvas")
    const backgroundColor = canvasElement?.style.backgroundColor || "#ffffff"

    // 요소들의 모든 속성을 포함하여 저장
    const elementsWithAllProps = canvasElements.map((element) => ({
      ...element,
      zIndex: element.zIndex || 0,
      visible: element.visible !== false,
      opacity: element.opacity || 1,
    }))

    const projectData: ProjectData = {
      version: "1.0.0",
      canvasSize,
      backgroundColor,
      elements: elementsWithAllProps,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(projectData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)

    const link = document.createElement("a")
    link.href = url
    link.download = `banner-project-${new Date().getTime()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    console.log("프로젝트가 성공적으로 저장되었습니다.")
  }, [])

  const loadProject = useCallback((): Promise<ProjectData | null> => {
    return new Promise((resolve) => {
      const input = document.createElement("input")
      input.type = "file"
      input.accept = ".json"

      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (file) {
          const reader = new FileReader()
          reader.onload = (e) => {
            try {
              const projectData = JSON.parse(e.target?.result as string) as ProjectData
              resolve(projectData)
            } catch (error) {
              console.error("프로젝트 파일 로드 실패:", error)
              alert("올바르지 않은 프로젝트 파일입니다.")
              resolve(null)
            }
          }
          reader.readAsText(file)
        } else {
          resolve(null)
        }
      }

      input.click()
    })
  }, [])

  return {
    saveProject,
    loadProject,
  }
}
