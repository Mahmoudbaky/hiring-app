import { useId, useRef, useState } from "react"
import type { AxiosProgressEvent } from "axios"
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Loader2,
  X,
} from "lucide-react"
import api from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; filename: string; progress: number }
  | { status: "done"; filename: string }
  | { status: "error"; filename: string; message: string }

interface CvUploadProps {
  value?: string
  onChange: (url: string | undefined) => void
  /** "large" for the public apply page, "compact" for the dashboard manual-apply form */
  size?: "large" | "compact"
  invalid?: boolean
}

export function CvUpload({ onChange, size = "large", invalid }: CvUploadProps) {
  const [state, setState] = useState<UploadState>({ status: "idle" })
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()

  const handleFile = async (file: File) => {
    setState({ status: "uploading", filename: file.name, progress: 0 })

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await api.post<{ success: boolean; data: { url: string } }>(
        "upload/cv",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (e: AxiosProgressEvent) => {
            if (e.total) {
              const pct = Math.round((e.loaded / e.total) * 100)
              setState((prev) =>
                prev.status === "uploading" ? { ...prev, progress: pct } : prev
              )
            }
          },
        }
      )
      onChange(res.data.data.url)
      setState({ status: "done", filename: file.name })
    } catch {
      setState({
        status: "error",
        filename: file.name,
        message: "فشل رفع الملف، يرجى المحاولة مجدداً",
      })
      onChange(undefined)
    }
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ""
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const clear = () => {
    setState({ status: "idle" })
    onChange(undefined)
  }

  if (state.status === "idle") {
    return (
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-brand-dashed bg-brand-soft/40 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/40 hover:bg-brand-soft/70",
          size === "large" ? "px-6 py-9" : "min-h-[150px] px-4 py-6",
          dragging && "border-primary bg-brand-soft",
          invalid && "border-destructive"
        )}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-2xl bg-card text-primary shadow-[0_8px_20px_-12px_oklch(0.4_0.1_30/0.4)]",
            size === "large" ? "size-14" : "size-12"
          )}
        >
          <CloudUpload className="size-6" />
        </span>
        {size === "large" ? (
          <span className="text-base font-extrabold">
            اسحب الملف هنا أو{" "}
            <span className="text-brand-soft-foreground underline">
              اختر من جهازك
            </span>
          </span>
        ) : (
          <span className="text-sm font-extrabold">
            ارفع ملف السيرة الذاتية
          </span>
        )}
        <span className="text-[13px] text-muted-foreground">
          PDF أو Word · حتى 10 ميجابايت
        </span>
        <input
          id={inputId}
          ref={fileInputRef}
          type="file"
          className="sr-only"
          accept=".pdf,.doc,.docx"
          onChange={onInputChange}
        />
      </label>
    )
  }

  return (
    <div
      className="flex items-center gap-3 rounded-[20px] border border-border bg-card p-4"
      aria-live="polite"
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          state.status === "done"
            ? "tone-emerald"
            : state.status === "error"
              ? "tone-rose"
              : "bg-muted text-muted-foreground"
        )}
      >
        {state.status === "uploading" ? (
          <Loader2 className="size-5 animate-spin" />
        ) : state.status === "done" ? (
          <CheckCircle2 className="size-5" />
        ) : (
          <AlertCircle className="size-5" />
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="truncate text-sm font-bold">{state.filename}</span>
        {state.status === "uploading" && (
          <>
            <Progress value={state.progress} className="h-1.5" />
            <span className="text-xs text-muted-foreground">
              جاري الرفع… {state.progress}%
            </span>
          </>
        )}
        {state.status === "done" && (
          <span className="text-xs font-bold text-[oklch(0.45_0.12_155)]">
            تم الرفع بنجاح
          </span>
        )}
        {state.status === "error" && (
          <span className="text-xs text-destructive-foreground">
            {state.message}
          </span>
        )}
      </div>

      {state.status !== "uploading" && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={clear}
          aria-label="إزالة الملف"
        >
          <X />
        </Button>
      )}
    </div>
  )
}
