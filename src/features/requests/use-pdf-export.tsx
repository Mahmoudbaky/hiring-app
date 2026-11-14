import { useCallback, useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/components/ui/toast"
import { requestsService } from "@/services/requests.service"
import type { JobRequest, JobRequestDetail } from "@/types/api"
import { PrintableRequestCard } from "./printable-request-card"

type Printable = JobRequest | JobRequestDetail

/**
 * Renders request cards off-screen, captures each with html2canvas and
 * stitches them into one PDF. The heavy libraries are loaded on demand.
 */
export function usePdfExport() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const printRef = useRef<HTMLDivElement>(null)
  const [items, setItems] = useState<Printable[] | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (!items || !printRef.current) return
    const container = printRef.current
    let cancelled = false

    ;(async () => {
      try {
        const [{ default: jsPDF }, { default: html2canvas }] =
          await Promise.all([import("jspdf"), import("html2canvas-pro")])
        const cards = Array.from(container.children) as HTMLElement[]
        const pdf = new jsPDF({ unit: "px", format: "a4" })
        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()

        for (let i = 0; i < cards.length; i++) {
          const canvas = await html2canvas(cards[i], {
            scale: 2,
            backgroundColor: "#ffffff",
          })
          const img = canvas.toDataURL("image/png")
          let w = pageWidth
          let h = (canvas.height * w) / canvas.width
          if (h > pageHeight) {
            h = pageHeight
            w = (canvas.width * h) / canvas.height
          }
          if (i > 0) pdf.addPage()
          pdf.addImage(img, "PNG", (pageWidth - w) / 2, 0, w, h)
        }
        if (!cancelled)
          pdf.save(cards.length === 1 ? "job-request.pdf" : "job-requests.pdf")
      } catch {
        if (!cancelled) toast({ title: "فشل إنشاء ملف PDF", tone: "error" })
      } finally {
        if (!cancelled) {
          setItems(null)
          setExporting(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [items, toast])

  const exportMany = (list: Printable[]) => {
    if (exporting || list.length === 0) return
    setExporting(true)
    setItems(list)
  }

  const exportOne = useCallback(
    async (id: string) => {
      if (exporting) return
      setExporting(true)
      try {
        const detail = await queryClient.fetchQuery({
          queryKey: ["requests", id],
          queryFn: () => requestsService.getById(id),
        })
        setItems([detail])
      } catch {
        toast({ title: "فشل تحميل بيانات الطلب", tone: "error" })
        setExporting(false)
      }
    },
    [exporting, queryClient, toast]
  )

  const printArea = (
    <div
      ref={printRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-[-10000px] flex flex-col"
    >
      {items?.map((item) => (
        <PrintableRequestCard key={item.id} data={item} />
      ))}
    </div>
  )

  return { exporting, exportMany, exportOne, printArea }
}
