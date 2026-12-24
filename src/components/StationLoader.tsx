import { useEffect, useState } from "react"

export function useStationIntro() {
  const [intro, setIntro] = useState(true)
  const [introOut, setIntroOut] = useState(false)
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tuned = document.documentElement.classList.contains("channel-tune")
    if (reduced || tuned) {
      setIntro(false)
      setLoadCount(100)
      return
    }
    let frame = 0
    let hideTimer = 0
    let doneTimer = 0
    const started = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1600)
      setLoadCount(Math.round(progress * 100))
      if (progress < 1) frame = window.requestAnimationFrame(tick)
      else {
        hideTimer = window.setTimeout(() => setIntroOut(true), 180)
        doneTimer = window.setTimeout(() => setIntro(false), 700)
      }
    }
    frame = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(hideTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return { intro, introOut, loadCount }
}

export default function StationLoader({
  loading,
  loadCount,
  leaving,
}: {
  loading: string
  loadCount: number
  leaving: boolean
}) {
  return (
    <div className={`station-loader ${leaving ? "is-out" : ""}`} role="status" aria-label={`${loading}, ${loadCount}%`}>
      <p className="station-loader-brand">HOLY-CODE</p>
      <p className="station-loader-year">{2000 + Math.round((loadCount / 100) * 26)}</p>
      <div className="station-loader-foot">
        <p>{loading}</p>
        <p>{loadCount}</p>
        <div className="station-loader-bar" style={{ ["--loaded" as string]: String(loadCount / 100) }}>
          <i className="station-loader-ticks" />
          <i className="station-loader-dashes" />
        </div>
      </div>
    </div>
  )
}
