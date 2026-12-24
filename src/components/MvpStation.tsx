import { useCallback, useEffect, useRef, useState } from "react"
import { ctaIsLink, resolveCta, type CtaKind, type MvpCassette } from "../data/mvps"
import type { StationCopy } from "../i18n/station"
import MvpWorkView from "./MvpWorkView"
import StationFooter from "./StationFooter"
import StationLoader, { useStationIntro } from "./StationLoader"
import VhsCarousel from "./VhsCarousel"

export type StationUi = Omit<StationCopy, "mvps" | "meta" | "listName">

interface MvpStationProps {
  locale: "es" | "en"
  copy: StationUi
  mvps: MvpCassette[]
  localeSwitchHref: string
  localeSwitchLabel: string
  profileHref: string
}

function ctaLabel(kind: CtaKind, copy: StationUi) {
  if (kind === "live") return copy.cta.live
  if (kind === "beta") return copy.cta.beta
  if (kind === "coming_soon") return copy.cta.comingSoon
  if (kind === "private") return copy.cta.private
  return copy.cta.pending
}

type SwapPhase = "idle" | "in" | "out"
type TunePhase = "idle" | "in" | "out"

const TUNE_MS = 900

function SwapLine({
  text,
  phase,
  delayIn,
  delayOut,
}: {
  text: string
  phase: SwapPhase
  delayIn: number
  delayOut: number
}) {
  const motion = phase === "idle" ? "" : phase === "out" ? "is-out" : "is-in"
  return (
    <span className="swap">
      <span
        className={`swap-i ${motion}`.trim()}
        style={{ animationDelay: `${phase === "out" ? delayOut : delayIn}s` }}
      >
        {text}
      </span>
    </span>
  )
}

function MvpCta({
  mvp,
  copy,
  phase,
  onOpen,
}: {
  mvp: MvpCassette
  copy: StationUi
  phase: SwapPhase
  onOpen: () => void
}) {
  const kind = resolveCta(mvp)
  const label = ctaLabel(kind, copy)
  const className =
    "inline-flex w-full items-center justify-center gap-2 border px-4 py-3 font-vhs text-xs tracking-wider"

  if (ctaIsLink(kind)) {
    return (
      <a
        id="mvp-cta"
        href={mvp.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${className} border-transparent font-medium text-[#0A0A0C]`}
        style={{ backgroundColor: mvp.accentColor }}
      >
        <SwapLine text={label} phase={phase} delayIn={0.21} delayOut={0} />
        <span aria-hidden="true">↗</span>
        <span className="sr-only"> {copy.cta.newTab}</span>
      </a>
    )
  }

  return (
    <button
      id="mvp-cta"
      type="button"
      onClick={onOpen}
      className={`${className} border-[#3F3F46] text-[#E4E4E7] hover:border-[#52525B] hover:text-white`}
    >
      <SwapLine text={copy.workPanel.openTape} phase={phase} delayIn={0.21} delayOut={0} />
    </button>
  )
}

export default function MvpStation({
  locale,
  copy,
  mvps,
  localeSwitchHref,
  localeSwitchLabel,
  profileHref,
}: MvpStationProps) {
  const [index, setIndex] = useState(0)
  const [shownIndex, setShownIndex] = useState(0)
  const [captionPhase, setCaptionPhase] = useState<SwapPhase>("idle")
  const [workIndex, setWorkIndex] = useState<number | null>(null)
  const [tune, setTune] = useState<TunePhase>("idle")
  const [clock, setClock] = useState("")
  const { intro, introOut, loadCount } = useStationIntro()
  const workOpenRef = useRef(false)
  const tuneRef = useRef<TunePhase>("idle")
  const tuneTimer = useRef(0)
  workOpenRef.current = workIndex !== null
  tuneRef.current = tune

  const active = mvps[index] ?? mvps[0]
  const shown = mvps[shownIndex] ?? active

  const clearTuneTimer = useCallback(() => {
    if (!tuneTimer.current) return
    window.clearTimeout(tuneTimer.current)
    tuneTimer.current = 0
  }, [])

  useEffect(() => () => clearTuneTimer(), [clearTuneTimer])

  const openWork = useCallback((at: number = index) => {
    if (workOpenRef.current || tuneRef.current !== "idle") return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setWorkIndex(at)
    if (reduced) {
      setTune("idle")
      return
    }
    setTune("in")
    clearTuneTimer()
    tuneTimer.current = window.setTimeout(() => {
      setTune("idle")
      tuneTimer.current = 0
    }, TUNE_MS)
  }, [clearTuneTimer, index])

  const closeWork = useCallback(() => {
    if (!workOpenRef.current || tuneRef.current === "out") return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    clearTuneTimer()
    if (reduced) {
      setTune("idle")
      setWorkIndex(null)
      return
    }
    setTune("out")
    tuneTimer.current = window.setTimeout(() => {
      setWorkIndex(null)
      setTune("idle")
      tuneTimer.current = 0
    }, TUNE_MS)
  }, [clearTuneTimer])

  const move = useCallback(
    (delta: number) => {
      setIndex((current) => (current + delta + mvps.length) % mvps.length)
    },
    [mvps.length],
  )

  useEffect(() => {
    if (index === shownIndex) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      setShownIndex(index)
      setCaptionPhase("idle")
      return
    }
    setCaptionPhase("out")
    const timer = window.setTimeout(() => {
      setShownIndex(index)
      setCaptionPhase("in")
    }, 560)
    return () => window.clearTimeout(timer)
  }, [index, shownIndex])

  useEffect(() => {
    const format = new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    const tick = () => setClock(format.format(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [locale])

  useEffect(() => {
    document.documentElement.classList.toggle("work-open", workIndex !== null)
    return () => document.documentElement.classList.remove("work-open")
  }, [workIndex])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (workOpenRef.current) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault()
        move(event.key === "ArrowRight" ? 1 : -1)
        return
      }

      if (event.key === "Enter") {
        if (target?.closest("a, button")) return
        event.preventDefault()
        openWork(index)
      }
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, move, openWork])

  if (!active || !shown) return null

  const navClass =
    "font-vhs text-[11px] tracking-[0.16em] text-[#E4E4E7] hover:text-white"

  return (
    <div className="relative z-10 flex min-h-dvh flex-col bg-transparent font-station text-[#F4F4F5] lg:h-dvh lg:overflow-clip">
      {intro ? <StationLoader loading={copy.loading} loadCount={loadCount} leaving={introOut} /> : null}
      <div
        className={`station-tune flex min-h-0 flex-1 flex-col ${intro && !introOut ? "station-boot" : "station-ready"} ${tune === "in" ? "is-tune-out" : ""} ${tune === "out" ? "is-tune-in" : ""}`.trim()}
        inert={intro || workIndex !== null ? true : undefined}
      >
        <header className="station-header flex shrink-0 items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <h1 className="station-reveal min-w-0">
            <span className="inline-flex items-center gap-2">
              <span className="whitespace-nowrap font-vhs text-xs tracking-[0.2em]">{copy.brand}</span>
              <span className="inline-flex items-center gap-1.5 font-vhs text-[10px] tracking-wider text-[#A1A1AA]">
                <span className="size-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                <span className="station-online-label">{copy.online}</span>
              </span>
            </span>
            <span className="sr-only">{copy.tagline}</span>
          </h1>
          <div className="station-nav station-reveal station-reveal-2 flex items-center gap-4">
            <a className={navClass} href={profileHref} data-channel>
              {copy.profile}
            </a>
            <a className={navClass} href={localeSwitchHref} data-channel>
              {localeSwitchLabel}
            </a>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-3 pb-3">
          <div className="station-reveal station-reveal-3 w-full">
            <VhsCarousel
              mvps={mvps}
              activeIndex={index}
              label={copy.shelfLabel}
              posterAlt={copy.posterAlt}
              locked={intro || workIndex !== null}
              onSelect={setIndex}
              onOpenActive={openWork}
            />
          </div>

          <p className="sr-only">{copy.workPanel.openTapeHint}</p>

          <div className="station-reveal station-reveal-3 mt-1 flex items-center gap-4">
            <button type="button" className={navClass} onClick={() => move(-1)} aria-label={copy.prev}>
              ←
            </button>
            <button type="button" className={navClass} onClick={() => move(1)} aria-label={copy.next}>
              →
            </button>
          </div>

          <div aria-live="polite" aria-atomic="true" className="station-reveal station-reveal-4 mt-3 w-full max-w-xl text-center">
            <article aria-labelledby={`mvp-title-${shown.id}`}>
              <h2 id={`mvp-title-${shown.id}`} className="font-station text-xl font-semibold tracking-tight sm:text-2xl">
                <SwapLine text={shown.title} phase={captionPhase} delayIn={0.07} delayOut={0.07} />
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                <SwapLine text={shown.summary} phase={captionPhase} delayIn={0.14} delayOut={0} />
              </p>
              <p className="mt-2 font-vhs text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                <SwapLine
                  text={`${shown.category} · ${copy.status[shown.status]}`}
                  phase={captionPhase}
                  delayIn={0.21}
                  delayOut={0}
                />
              </p>
            </article>
          </div>

          <div className="station-reveal station-reveal-4 mt-3 w-full max-w-xs">
            <MvpCta mvp={shown} copy={copy} phase={captionPhase} onOpen={() => openWork(shownIndex)} />
          </div>
        </div>

        <StationFooter
          locale={locale}
          copy={copy}
          clock={clock}
          center={copy.loaded.replace("{count}", String(mvps.length))}
        />
      </div>

      {workIndex !== null ? (
        <MvpWorkView
          copy={copy}
          mvps={mvps}
          index={workIndex}
          tune={tune}
          onClose={closeWork}
          onChangeIndex={setWorkIndex}
        />
      ) : null}

      {tune === "in" || tune === "out" ? <div className="tape-channel" aria-hidden="true" /> : null}
    </div>
  )
}