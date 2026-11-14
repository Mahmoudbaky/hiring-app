import { useCallback } from "react"

export function useOpenCv() {
  const openCv = useCallback((storedUrl: string) => {
    window.open(storedUrl, "_blank", "noopener,noreferrer")
  }, [])

  return { openCv }
}
