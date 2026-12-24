interface MonitorChromeProps {
  url: string
  addressLabel: string
  prevLabel: string
  nextLabel: string
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
}

const controlClass =
  "inline-flex h-8 w-8 items-center justify-center border border-[#26262E] font-vhs text-sm text-[#F4F4F5] hover:border-[#A1A1AA] disabled:cursor-not-allowed disabled:text-[#52525B] disabled:hover:border-[#26262E]"

export default function MonitorChrome({
  url,
  addressLabel,
  prevLabel,
  nextLabel,
  canPrev,
  canNext,
  onPrev,
  onNext,
}: MonitorChromeProps) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-[#26262E] bg-[#101014] px-3 py-2">
      <div className="flex shrink-0 gap-1.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#3F3F46]" />
        <span className="size-2.5 rounded-full bg-[#3F3F46]" />
        <span className="size-2.5 rounded-full bg-[#3F3F46]" />
      </div>
      <button type="button" className={controlClass} onClick={onPrev} disabled={!canPrev} aria-label={prevLabel}>
        <span aria-hidden="true">←</span>
      </button>
      <button type="button" className={controlClass} onClick={onNext} disabled={!canNext} aria-label={nextLabel}>
        <span aria-hidden="true">→</span>
      </button>
      <p className="min-w-0 flex-1 truncate font-vhs text-[11px] text-[#A1A1AA]" aria-label={addressLabel}>
        {url}
      </p>
    </div>
  )
}
