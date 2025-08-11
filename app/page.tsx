"use client"

import { useState, useCallback } from "react"
import { BannerEditor } from "@/components/banner-editor"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { ExportModal } from "@/components/export-modal"
import { useUndoRedo } from "@/hooks/use-undo-redo"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import { useProjectManager } from "@/hooks/use-project-manager"
import { useLayerManager } from "@/hooks/use-layer-manager"

export default function Home() {
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [showExportModal, setShowExportModal] = useState(false)
  const [canvasSize, setCanvasSize] = useState({ width: 360, height: 240 })
  const [copiedElement, setCopiedElement] = useState<any>(null)

  const {
    currentState: canvasElements,
    pushState: setCanvasElements,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoRedo<any[]>([])

  const { saveProject, loadProject } = useProjectManager()
  const { bringToFront, sendToBack, bringForward, sendBackward, normalizeZIndexes } = useLayerManager()

  // setCanvasElements를 래핑하여 자동으로 히스토리에 추가
  const updateCanvasElements = useCallback(
    (newElements: any[] | ((prev: any[]) => any[])) => {
      console.log("🔄 updateCanvasElements called with:", typeof newElements === "function" ? "function" : newElements)

      if (typeof newElements === "function") {
        // 함수형 업데이트인 경우
        const updatedElements = newElements(canvasElements)
        console.log("📝 Function update result:", updatedElements)
        setCanvasElements(updatedElements)
      } else {
        // 직접 값 업데이트인 경우
        console.log("📝 Direct update:", newElements)
        setCanvasElements(newElements)
      }
    },
    [canvasElements, setCanvasElements],
  )

  const deleteSelectedElement = () => {
    if (selectedElement) {
      const newElements = canvasElements.filter((el) => el.id !== selectedElement)
      updateCanvasElements(newElements)
      setSelectedElement(null)
    }
  }

  const copySelectedElement = () => {
    if (selectedElement) {
      const element = canvasElements.find((el) => el.id === selectedElement)
      if (element) {
        setCopiedElement(element)
      }
    }
  }

  const pasteElement = () => {
    if (copiedElement) {
      const maxZIndex = Math.max(...canvasElements.map((el) => el.zIndex || 0), 0)
      const newElement = {
        ...copiedElement,
        id: `${copiedElement.type}-${Date.now()}`,
        x: copiedElement.x + 20,
        y: copiedElement.y + 20,
        zIndex: maxZIndex + 1,
      }
      updateCanvasElements([...canvasElements, newElement])
    }
  }

  const handleUndo = () => {
    const previousState = undo()
    console.log("↩️ Undo result:", previousState)
  }

  const handleRedo = () => {
    const nextState = redo()
    console.log("↪️ Redo result:", nextState)
  }

  const handleBringToFront = () => {
    if (selectedElement) {
      const newElements = bringToFront(canvasElements, selectedElement)
      updateCanvasElements(normalizeZIndexes(newElements))
    }
  }

  const handleSendToBack = () => {
    if (selectedElement) {
      const newElements = sendToBack(canvasElements, selectedElement)
      updateCanvasElements(normalizeZIndexes(newElements))
    }
  }

  const handleBringForward = () => {
    if (selectedElement) {
      const newElements = bringForward(canvasElements, selectedElement)
      updateCanvasElements(normalizeZIndexes(newElements))
    }
  }

  const handleSendBackward = () => {
    if (selectedElement) {
      const newElements = sendBackward(canvasElements, selectedElement)
      updateCanvasElements(normalizeZIndexes(newElements))
    }
  }

  const handleSaveProject = () => {
    saveProject(canvasElements, canvasSize)
  }

  const handleLoadProject = async () => {
    const projectData = await loadProject()
    if (projectData) {
      setCanvasElements(projectData.elements)
      setCanvasSize(projectData.canvasSize)

      // 배경색 복원
      const canvasElement = document.getElementById("canvas")
      if (canvasElement) {
        canvasElement.style.backgroundColor = projectData.backgroundColor
      }

      setSelectedElement(null)
    }
  }

  useKeyboardShortcuts({
    selectedElement,
    onDelete: deleteSelectedElement,
    onEscape: () => setSelectedElement(null),
    onUndo: handleUndo,
    onRedo: handleRedo,
    onCopy: copySelectedElement,
    onPaste: pasteElement,
  })

  console.log("🏠 Home component render - canvasElements:", canvasElements?.length || 0)

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        onExport={() => setShowExportModal(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        onSave={handleSaveProject}
        onLoad={handleLoadProject}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          selectedElement={selectedElement}
          canvasElements={canvasElements}
          setCanvasElements={updateCanvasElements}
          canvasSize={canvasSize}
          onCanvasSizeChange={setCanvasSize}
          onBringToFront={handleBringToFront}
          onSendToBack={handleSendToBack}
          onBringForward={handleBringForward}
          onSendBackward={handleSendBackward}
          onSelectElement={setSelectedElement}
        />

        <div className="flex-1 flex items-center justify-center p-8">
          <BannerEditor
            selectedElement={selectedElement}
            setSelectedElement={setSelectedElement}
            canvasElements={canvasElements}
            setCanvasElements={updateCanvasElements}
            canvasSize={canvasSize}
          />
        </div>
      </div>

      {showExportModal && (
        <ExportModal
          canvasElements={canvasElements}
          canvasSize={canvasSize}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  )
}
