"use client"

import type React from "react"

import { useEffect, useRef } from "react"

interface TextEditorProps {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  style: React.CSSProperties
}

export function TextEditor({ value, onChange, onBlur, style }: TextEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault()
      onBlur()
    }
  }

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      onKeyDown={handleKeyDown}
      style={{
        ...style,
        border: "2px solid #3b82f6",
        outline: "none",
        background: "transparent",
        minWidth: "100px",
      }}
      className="absolute"
    />
  )
}
