/* Grouped key/value block used by the request & candidate detail panels. */
export interface DetailItem {
  label: string
  value: string | null | undefined
  ltr?: boolean
}

export function DetailSection({
  title,
  items,
  children,
}: {
  title: string
  items?: DetailItem[]
  children?: React.ReactNode
}) {
  const visible = items?.filter((i) => i.value)
  return (
    <section className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-[18px]">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      {visible && visible.length > 0 && (
        <dl className="grid [grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-x-4 gap-y-3.5">
          {visible.map((it) => (
            <div key={it.label} className="flex flex-col gap-1">
              <dt className="text-[12.5px] text-muted-foreground">
                {it.label}
              </dt>
              <dd
                dir={it.ltr ? "ltr" : undefined}
                className={
                  it.ltr ? "text-end text-sm font-bold" : "text-sm font-bold"
                }
              >
                {it.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  )
}

export function DetailNote({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-2xl bg-card px-3.5 py-3">
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      <p className="text-sm leading-relaxed whitespace-pre-line">{text}</p>
    </div>
  )
}
