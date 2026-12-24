import type { MvpCassette } from "../data/mvps"

interface VhsShelfProps {
  mvps: MvpCassette[]
  activeIndex: number
  label: string
  onSelect: (index: number) => void
  registerSpine: (index: number, node: HTMLButtonElement | null) => void
}

export default function VhsShelf({ mvps, activeIndex, label, onSelect, registerSpine }: VhsShelfProps) {
  return (
    <nav aria-label={label} className="flex min-h-0 flex-col lg:h-full">
      <ul
        data-shelf
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-0.5 pb-1 lg:h-full lg:flex-1 lg:snap-none lg:flex-col lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-y-contain lg:pb-0"
      >
        {mvps.map((mvp, index) => {
          const selected = index === activeIndex
          return (
            <li key={mvp.id} className="shrink-0 snap-start lg:shrink">
              <button
                type="button"
                ref={(node) => registerSpine(index, node)}
                aria-pressed={selected}
                onClick={() => onSelect(index)}
                className="relative flex h-28 w-[7.5rem] flex-col justify-between overflow-hidden border px-2.5 py-2 text-left motion-safe:lg:transition-transform motion-safe:lg:hover:-translate-x-2 lg:h-auto lg:min-h-[4.75rem] lg:w-full"
                style={{
                  backgroundColor: mvp.spineColor,
                  borderColor: selected ? mvp.accentColor : "#26262E",
                  boxShadow: selected ? `inset 4px 0 0 ${mvp.accentColor}` : undefined,
                }}
              >
                <span className="font-vhs text-[10px] tracking-wider" style={{ color: mvp.accentColor }}>
                  {mvp.code}
                </span>
                <span className="font-station text-sm font-semibold leading-tight text-[#F4F4F5]">{mvp.title}</span>
                <span className="line-clamp-2 font-vhs text-[10px] uppercase leading-tight tracking-wide text-[#D4D4D8]">
                  {mvp.category}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
