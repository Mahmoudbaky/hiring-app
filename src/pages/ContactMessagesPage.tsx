import { useRef, useState } from "react"
import { CheckCheck, Inbox, Mail, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  useContactMessages,
  useDeleteContact,
  useMarkContactRead,
} from "@/hooks/useContact"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/common/page-header"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { relativeTime } from "@/features/requests/utils"
import type { ContactMessage } from "@/types/api"

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

function MessageDetail({
  msg,
  onMarkRead,
  onDelete,
  marking,
}: {
  msg: ContactMessage
  onMarkRead: () => void
  onDelete: () => void
  marking: boolean
}) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-[12.5px] font-bold text-muted-foreground">
            الموضوع
          </span>
          <h2 className="text-[22px] font-extrabold">{msg.subject}</h2>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-[42px]"
            disabled={msg.isRead || marking}
            onClick={onMarkRead}
          >
            <CheckCheck />
            {msg.isRead ? "مقروءة" : "تحديد كمقروء"}
          </Button>
          <Button
            variant="destructive-soft"
            size="sm"
            className="h-[42px]"
            onClick={onDelete}
          >
            <Trash2 />
            حذف
          </Button>
        </div>
      </div>

      <dl className="grid [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))] gap-3 rounded-[18px] bg-surface p-4">
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-muted-foreground">الاسم</dt>
          <dd className="text-sm font-bold">{msg.fullName}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-muted-foreground">البريد الإلكتروني</dt>
          <dd className="text-sm font-bold">
            <a
              href={`mailto:${msg.email}`}
              dir="ltr"
              className="hover:text-brand-soft-foreground hover:underline"
            >
              {msg.email}
            </a>
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-muted-foreground">رقم الهاتف</dt>
          <dd className="text-sm font-bold">
            <a
              href={`tel:${msg.phone}`}
              dir="ltr"
              className="hover:text-brand-soft-foreground hover:underline"
            >
              {msg.phone}
            </a>
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-muted-foreground">التاريخ</dt>
          <dd className="text-sm font-bold">{formatDate(msg.createdAt)}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <span className="text-[12.5px] font-bold text-muted-foreground">
          الرسالة
        </span>
        <p className="text-[15.5px] leading-loose whitespace-pre-line">
          {msg.message}
        </p>
      </div>
    </>
  )
}

export function ContactMessagesPage() {
  const { data: messages = [], isLoading } = useContactMessages()
  const { mutate: markRead, isPending: marking } = useMarkContactRead()
  const { mutate: remove, isPending: deleting } = useDeleteContact()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const detailRef = useRef<HTMLElement>(null)

  const unreadCount = messages.filter((m) => !m.isRead).length
  // Show the first message until the user picks one — without marking it read.
  const current = messages.find((m) => m.id === selectedId) ?? messages[0]

  const open = (msg: ContactMessage) => {
    setSelectedId(msg.id)
    if (!msg.isRead) markRead(msg.id)
    // On narrow screens the detail sits below the list
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        detailRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      )
    }
  }

  const handleDelete = () => {
    if (!confirmDeleteId) return
    remove(confirmDeleteId, {
      onSuccess: () => {
        if (confirmDeleteId === current?.id) setSelectedId(null)
        setConfirmDeleteId(null)
      },
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="رسائل التواصل"
        attention={unreadCount > 0}
        description={
          unreadCount > 0
            ? `${unreadCount} رسالة غير مقروءة`
            : "الرسائل الواردة من صفحة اتصل بنا"
        }
      />

      {isLoading ? (
        <div className="flex flex-col gap-4 lg:flex-row">
          <Skeleton className="h-[420px] rounded-2xl lg:flex-1" />
          <Skeleton className="h-[420px] rounded-2xl lg:flex-[2]" />
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-20 text-center">
          <span className="flex size-16 items-center justify-center rounded-[20px] bg-muted text-muted-foreground">
            <Inbox className="size-7" aria-hidden="true" />
          </span>
          <p className="text-lg font-extrabold">لا توجد رسائل بعد</p>
          <p className="text-sm text-muted-foreground">
            ستظهر هنا الرسائل المرسلة من صفحة اتصل بنا.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-stretch gap-4 lg:flex-row">
          <section
            aria-label="قائمة الرسائل"
            className="flex max-h-[70vh] min-w-0 flex-col gap-0.5 overflow-y-auto rounded-2xl border border-border bg-card p-2 lg:max-h-[calc(100vh-14rem)] lg:flex-1"
          >
            {messages.map((m) => {
              const on = m.id === current?.id
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-current={on || undefined}
                  onClick={() => open(m)}
                  className={cn(
                    "flex w-full gap-3 rounded-[18px] p-3.5 text-start transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    on ? "bg-brand-soft" : "hover:bg-muted/60"
                  )}
                >
                  <Avatar name={m.fullName} size={42} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate text-sm",
                          m.isRead ? "font-normal" : "font-extrabold"
                        )}
                      >
                        {m.fullName}
                      </span>
                      <span className="text-xs whitespace-nowrap text-muted-foreground">
                        {relativeTime(m.createdAt)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "truncate text-[13.5px]",
                        m.isRead ? "font-normal" : "font-extrabold"
                      )}
                    >
                      {m.subject}
                    </span>
                    <span className="truncate text-[12.5px] text-muted-foreground">
                      {m.message}
                    </span>
                  </span>
                  {!m.isRead && (
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-chart-1">
                      <span className="sr-only">غير مقروءة</span>
                    </span>
                  )}
                </button>
              )
            })}
          </section>

          <article
            ref={detailRef}
            aria-live="polite"
            className="flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl border border-border bg-card p-6 sm:p-7 lg:flex-[2]"
          >
            {current ? (
              <MessageDetail
                msg={current}
                marking={marking}
                onMarkRead={() => markRead(current.id)}
                onDelete={() => setConfirmDeleteId(current.id)}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
                <Mail className="size-6" aria-hidden="true" />
                اختر رسالة لعرضها
              </div>
            )}
          </article>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(o) => !o && setConfirmDeleteId(null)}
        description="هل أنت متأكد من حذف هذه الرسالة؟ لا يمكن التراجع عن هذا الإجراء."
        pending={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
